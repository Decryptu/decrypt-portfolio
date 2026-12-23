"use server";

import type { Captcha } from "@/lib/spam-guard";
import { createCaptcha } from "@/lib/spam-guard";

// biome-ignore lint/suspicious/useAwait: server actions have to be async.
export async function getContactCaptcha(): Promise<Captcha> {
  return createCaptcha();
}
