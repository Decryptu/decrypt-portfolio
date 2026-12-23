import "server-only";
import {
  createHash,
  createHmac,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";
import { Redis } from "@upstash/redis";
import { headers } from "next/headers";
import { shouldUseRedis } from "@/lib/redis-guard";

const CAPTCHA_TTL_MS = 10 * 60 * 1000;
const CAPTCHA_MIN_MS = 1500;
const BAN_TTL_SECONDS = 60 * 60 * 24 * 30;
const DAY_SECONDS = 60 * 60 * 24;
const MAX_SUBMISSIONS_PER_DAY = 5;

// Phrases from the "we noticed your website" SEO spam and similar bulk
// outreach. A match only flags the email subject, it never drops a message.
const SPAM_PHRASES = [
  "seo",
  "search engine optimization",
  "search engine ranking",
  "backlink",
  "page rank",
  "google ranking",
  "bing ranking",
  "website audit",
  "rank higher",
  "digital marketing",
  "increase your traffic",
  "improve your visibility",
  "struggling to appear on search engines",
  "top search results",
  "keyword ranking",
  "web design service",
  "guest post",
];

// Whole words only ("seo" must not match "Seoul"), with an optional plural.
const SPAM_PHRASES_RE = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${SPAM_PHRASES.join("|")})s?(?![\\p{L}\\p{N}])`,
  "iu"
);

// The fallback is public, so anyone could forge tokens with it: production
// has to refuse to run without a real secret.
function captchaSecret(): string {
  const secret = process.env.CONTACT_FORM_SECRET;
  if (secret) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("CONTACT_FORM_SECRET is not set");
  }
  return "dev-only-insecure-secret";
}

const sign = (data: string): string =>
  createHmac("sha256", captchaSecret()).update(data).digest("hex");

const safeEqual = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
};

const signToken = (id: string, issuedAt: string): string =>
  sign(`token|${id}|${issuedAt}`);
const signAnswer = (id: string, issuedAt: string, answer: string): string =>
  sign(`answer|${id}|${issuedAt}|${answer}`);

/** Runs a Redis call, falling back when Redis is off or down: an outage must not cost a lead. */
async function withRedis<T>(
  fallback: T,
  run: (redis: Redis) => Promise<T>
): Promise<T> {
  if (!shouldUseRedis()) {
    return fallback;
  }
  try {
    // One quick retry: the default backoff keeps the visitor waiting for
    // several seconds per call during an outage.
    return await run(
      Redis.fromEnv({ retry: { backoff: () => 200, retries: 1 } })
    );
  } catch (error) {
    console.error("Spam guard: Redis unavailable:", error);
    return fallback;
  }
}

export interface Captcha {
  question: string;
  token: string;
}

/** Math captcha. The answer only exists inside a signature, never in the token. */
export function createCaptcha(): Captcha {
  const a = randomInt(2, 10);
  const b = randomInt(2, 10);
  const id = randomUUID();
  const issuedAt = String(Date.now());
  const token = [
    id,
    issuedAt,
    signToken(id, issuedAt),
    signAnswer(id, issuedAt, String(a + b)),
  ].join(".");
  return { question: `${a} + ${b}`, token };
}

export type CaptchaStatus = "ok" | "wrong" | "expired";

export async function verifyCaptcha(
  token: string,
  answer: string
): Promise<CaptchaStatus> {
  const parts = token.split(".");
  if (parts.length !== 4) {
    return "wrong";
  }
  const [id, issuedAt, tokenSig, answerSig] = parts;
  // Checked before Redis is touched, so forged tokens cannot create keys.
  if (!safeEqual(tokenSig, signToken(id, issuedAt))) {
    return "wrong";
  }
  const age = Date.now() - Number(issuedAt);
  if (age > CAPTCHA_TTL_MS) {
    return "expired";
  }
  // Too fast: a bot filling the form instantly.
  if (age < CAPTCHA_MIN_MS) {
    return "wrong";
  }
  // Every attempt uses the token up, right or wrong, so it can be neither
  // replayed nor brute-forced.
  const firstUse = await withRedis(true, async (redis) =>
    Boolean(
      await redis.set(`spam:captcha:${id}`, 1, {
        nx: true,
        px: CAPTCHA_TTL_MS,
      })
    )
  );
  if (!firstUse) {
    return "expired";
  }
  return safeEqual(answerSig, signAnswer(id, issuedAt, answer.trim()))
    ? "ok"
    : "wrong";
}

export async function getClientIpHash(): Promise<string | null> {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("cf-connecting-ip");
  return ip ? createHash("sha256").update(ip).digest("hex") : null;
}

// Not the old `spam:ban:` prefix: those bans also came from the keyword
// filter, which caught real visitors.
const banKey = (ipHash: string) => `spam:honeypot:${ipHash}`;

export async function isBanned(ipHash: string): Promise<boolean> {
  return await withRedis(false, async (redis) =>
    Boolean(await redis.get(banKey(ipHash)))
  );
}

export async function ban(ipHash: string): Promise<void> {
  await withRedis(null, (redis) =>
    redis.set(banKey(ipHash), 1, { ex: BAN_TTL_SECONDS })
  );
}

/** Counts a submission and returns true once the daily cap is exceeded. */
export async function isOverDailyLimit(ipHash: string): Promise<boolean> {
  return await withRedis(false, async (redis) => {
    const day = new Date().toISOString().slice(0, 10);
    const key = `spam:count:${ipHash}:${day}`;
    const [count] = await redis
      .multi()
      .incr(key)
      .expire(key, DAY_SECONDS)
      .exec<[number, number]>();
    return count > MAX_SUBMISSIONS_PER_DAY;
  });
}

export const containsSpamPhrase = (value: string | undefined): boolean =>
  value !== undefined && SPAM_PHRASES_RE.test(value);

const WHITESPACE_RE = /\s/u;
const LETTER_RE = /[a-zA-Z]/gu;
const VOWEL_RE = /[aeiouAEIOU]/gu;
const LOWERCASE_RE = /[a-z]/u;
const UPPERCASE_RE = /[A-Z]/u;

/**
 * Bot form-fillers often drop random alphanumeric strings (no spaces, mixed
 * case, few vowels) into free-text fields instead of real sentences.
 */
export function looksLikeGibberish(value: string | undefined): boolean {
  if (!value) {
    return false;
  }
  const trimmed = value.trim();
  if (trimmed.length < 8 || WHITESPACE_RE.test(trimmed)) {
    return false;
  }
  const letters = trimmed.match(LETTER_RE) ?? [];
  if (letters.length < 8) {
    return false;
  }
  const vowels = trimmed.match(VOWEL_RE) ?? [];
  const vowelRatio = vowels.length / letters.length;
  const hasMixedCase = LOWERCASE_RE.test(trimmed) && UPPERCASE_RE.test(trimmed);
  return vowelRatio < 0.2 && hasMixedCase;
}
