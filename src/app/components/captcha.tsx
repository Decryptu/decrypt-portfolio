"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getContactCaptcha } from "@/lib/spam-actions";
import type { Captcha } from "@/lib/spam-guard";

/**
 * Loads a contact form captcha while `active`. Tokens are single-use and
 * expire, so call `refresh` after every failed submission.
 */
export const useCaptcha = (active: boolean) => {
  const [captcha, setCaptcha] = useState<Captcha | null>(null);
  const [answer, setAnswer] = useState("");
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    latest.current += 1;
    const request = latest.current;
    setCaptcha(null);
    setAnswer("");
    setFailed(false);
    try {
      const next = await getContactCaptcha();
      if (request === latest.current) {
        setCaptcha(next);
      }
    } catch {
      if (request === latest.current) {
        setFailed(true);
      }
    }
  }, []);

  useEffect(() => {
    if (active) {
      refresh();
    }
  }, [active, refresh]);

  return { answer, captcha, failed, refresh, setAnswer };
};

export type CaptchaState = ReturnType<typeof useCaptcha>;

export const CaptchaField = ({
  answer,
  captcha,
  failed,
  refresh,
  setAnswer,
}: CaptchaState) => {
  if (failed) {
    return (
      <p className="text-sm text-red-200" role="alert">
        The quick check could not be loaded.{" "}
        <button
          className="underline hover:text-white"
          onClick={refresh}
          type="button"
        >
          Try again
        </button>
      </p>
    );
  }
  return (
    <label className="block">
      <span className="mb-1 block text-xs tracking-wide text-zinc-400 uppercase">
        Quick check: {captcha ? `${captcha.question} = ?` : "loading…"}
      </span>
      <input
        autoComplete="off"
        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none"
        disabled={!captcha}
        inputMode="numeric"
        onChange={(e) => setAnswer(e.target.value)}
        required
        value={answer}
      />
    </label>
  );
};
