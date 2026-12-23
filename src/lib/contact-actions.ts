"use server";

import { Resend } from "resend";
import { z } from "zod";
import {
  ban,
  containsSpamPhrase,
  getClientIpHash,
  isBanned,
  isOverDailyLimit,
  looksLikeGibberish,
  verifyCaptcha,
} from "@/lib/spam-guard";

const FROM_ADDRESS = process.env.RESEND_FROM ?? "onboarding@resend.dev";
const TO_ADDRESS = process.env.CONTACT_EMAIL ?? "";

const shortText = z.string().max(300);
const longText = z.string().max(10_000);

const automationSchema = z.object({
  category: shortText.min(1),
  categoryOther: shortText.optional(),
  company: shortText.optional(),
  email: z.email().max(254),
  estimateLabel: shortText.min(1),
  freeText: longText.optional(),
  kind: z.literal("automation"),
  mode: shortText.min(1),
  modeOther: shortText.optional(),
  name: shortText.optional(),
  platform: shortText.min(1),
  platformOther: shortText.optional(),
});

const aiChatSchema = z.object({
  company: shortText.optional(),
  description: longText.min(1),
  email: z.email().max(254),
  kind: z.literal("ai-chat"),
});

const inputSchema = z.discriminatedUnion("kind", [
  automationSchema,
  aiChatSchema,
]);

export type ContactInput = z.infer<typeof inputSchema>;

const securitySchema = z.object({
  captchaAnswer: shortText,
  captchaToken: shortText,
  /** Hidden field. Real visitors never fill it in; bots usually do. */
  honeypot: z.string().optional(),
});

export type ContactSecurity = z.infer<typeof securitySchema>;

export type ContactResult = { ok: true } | { ok: false; error: string };

const SEND_FAILED =
  "Your message could not be sent. Please try again, or use the email on the contact page.";

const escapeHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const row = (label: string, value: string | undefined): string => {
  if (!value || value.trim() === "") {
    return "";
  }
  return `<tr><td style="padding:6px 12px 6px 0;color:#71717a;vertical-align:top;font-size:13px;">${escapeHtml(label)}</td><td style="padding:6px 0;color:#18181b;font-size:14px;">${escapeHtml(value).replaceAll("\n", "<br>")}</td></tr>`;
};

const renderAutomation = (
  data: z.infer<typeof automationSchema>
): { subject: string; html: string } => {
  const category =
    data.category === "Other" && data.categoryOther
      ? `Other: ${data.categoryOther}`
      : data.category;
  const mode =
    data.mode === "Other" && data.modeOther
      ? `Other: ${data.modeOther}`
      : data.mode;
  const platform =
    data.platform === "Other" && data.platformOther
      ? `Other: ${data.platformOther}`
      : data.platform;

  const subject = `New automation request: ${category} (${platform})`;

  const html = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#fafafa;padding:24px;color:#18181b;">
  <h2 style="margin:0 0 16px;font-size:18px;">New automation request</h2>
  <table style="width:100%;border-collapse:collapse;background:#ffffff;border:1px solid #e4e4e7;border-radius:8px;padding:12px 16px;">
    <tbody>
      ${row("Category", category)}
      ${row("Mode", mode)}
      ${row("Platform", platform)}
      ${row("Estimate", data.estimateLabel)}
      ${row("Details", data.freeText)}
      ${row("Email", data.email)}
      ${row("Name", data.name)}
      ${row("Company", data.company)}
    </tbody>
  </table>
</div>`;

  return { html, subject };
};

const renderAiChat = (
  data: z.infer<typeof aiChatSchema>
): { subject: string; html: string } => {
  const subject = "New AI Chat project enquiry";
  const html = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#fafafa;padding:24px;color:#18181b;">
  <h2 style="margin:0 0 16px;font-size:18px;">New AI Chat enquiry</h2>
  <table style="width:100%;border-collapse:collapse;background:#ffffff;border:1px solid #e4e4e7;border-radius:8px;padding:12px 16px;">
    <tbody>
      ${row("Project description", data.description)}
      ${row("Email", data.email)}
      ${row("Company", data.company)}
    </tbody>
  </table>
</div>`;
  return { html, subject };
};

const looksLikeSpam = (data: ContactInput): boolean => {
  const message = data.kind === "ai-chat" ? data.description : data.freeText;
  return [data.company, message].some(
    (value) => containsSpamPhrase(value) || looksLikeGibberish(value)
  );
};

/** Returns why the submission stops here, or null when it can be sent. */
async function checkSpamGuards(
  security: ContactSecurity
): Promise<ContactResult | null> {
  const ipHash = await getClientIpHash();

  // Only the honeypot bans, and only bots fill it: they get a fake success.
  if (security.honeypot?.trim()) {
    if (ipHash) {
      await ban(ipHash);
    }
    return { ok: true };
  }
  if (ipHash && (await isBanned(ipHash))) {
    return { ok: true };
  }

  const captcha = await verifyCaptcha(
    security.captchaToken,
    security.captchaAnswer
  );
  if (captcha !== "ok") {
    return {
      error:
        captcha === "expired"
          ? "The quick check expired. Here is a new one, please answer it and send again."
          : "That answer isn't quite right, please try the new one.",
      ok: false,
    };
  }

  if (ipHash && (await isOverDailyLimit(ipHash))) {
    return {
      error:
        "You've reached the limit of messages for today. Please use the email on the contact page instead.",
      ok: false,
    };
  }

  return null;
}

export async function submitContact(
  input: ContactInput,
  security: ContactSecurity
): Promise<ContactResult> {
  const parsed = inputSchema.safeParse(input);
  const parsedSecurity = securitySchema.safeParse(security);
  if (!(parsed.success && parsedSecurity.success)) {
    const badEmail = parsed.error?.issues.some((i) => i.path[0] === "email");
    return {
      error: badEmail
        ? "That email address doesn't look valid."
        : "Some of the answers are missing or too long.",
      ok: false,
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!(apiKey && TO_ADDRESS)) {
    console.error("Contact form: RESEND_API_KEY or CONTACT_EMAIL is not set");
    return { error: SEND_FAILED, ok: false };
  }

  try {
    const blocked = await checkSpamGuards(parsedSecurity.data);
    if (blocked) {
      return blocked;
    }

    const { subject, html } =
      parsed.data.kind === "automation"
        ? renderAutomation(parsed.data)
        : renderAiChat(parsed.data);

    const { error } = await new Resend(apiKey).emails.send({
      from: FROM_ADDRESS,
      html,
      replyTo: parsed.data.email,
      subject: looksLikeSpam(parsed.data) ? `[spam?] ${subject}` : subject,
      to: TO_ADDRESS,
    });
    if (error) {
      throw new Error(error.message);
    }
    return { ok: true };
  } catch (error) {
    console.error("Contact form: failed to send:", error);
    return { error: SEND_FAILED, ok: false };
  }
}
