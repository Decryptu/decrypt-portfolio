"use server";

import type { Captcha } from "@/lib/spam-guard";
import { createCaptcha } from "@/lib/spam-guard";

export async function getContactCaptcha(): Promise<Captcha> {
  return await createCaptcha();
}
