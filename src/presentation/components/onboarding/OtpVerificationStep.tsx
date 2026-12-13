"use client";

import * as React from "react";
import { Button } from "@/presentation/components/ui/button";
import { BrandLogo } from "./BrandLogo";

interface OtpVerificationStepProps {
  email: string;
  onVerify: (code: string) => void;
  onResend?: () => void;
}

export function OtpVerificationStep({
  email,
  onVerify,
  onResend,
}: OtpVerificationStepProps) {
  const [digits, setDigits] = React.useState<string[]>([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);
  const inputsRef = React.useRef<Array<HTMLInputElement | null>>([]);

  const handleChange = (idx: number, val: string) => {
    const clean = val
      .replace(/[^0-9a-zA-Z]/g, "")
      .slice(-1)
      .toUpperCase();
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData
      .getData("text")
      .replace(/[^0-9a-zA-Z]/g, "")
      .slice(0, 6)
      .toUpperCase();
    if (!pasted) return;
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();
  };

  const code = digits.join("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 4) return;
    onVerify(code);
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white px-4 py-10">
      <div className="mx-auto flex w-full max-w-[400px] flex-col items-center pt-6">
        <BrandLogo />
        <h1 className="mt-6 text-center text-xl font-semibold text-[#172b4d]">
          We&apos;ve emailed you a code
        </h1>
        <p className="mt-2 text-center text-xs text-[#44546f]">
          To complete your account setup, enter the code we&apos;ve sent to:
        </p>
        <p className="mt-0.5 text-center text-xs font-semibold text-[#172b4d]">
          {email}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 w-full space-y-5">
          <div className="flex items-center justify-center gap-2">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputsRef.current[idx] = el;
                }}
                type="text"
                inputMode="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                className="h-11 w-11 rounded-[3px] border border-[#8590a2] text-center text-base font-semibold text-[#172b4d] focus:border-[#0c66e4] focus:outline-none focus:ring-2 focus:ring-[#0c66e4]/20"
              />
            ))}
          </div>

          <Button type="submit" className="h-10 w-full font-semibold">
            Verify
          </Button>
        </form>

        <button
          type="button"
          onClick={onResend}
          className="mt-4 text-xs font-medium text-[#0c66e4] hover:underline cursor-pointer"
        >
          Didn&apos;t receive an email? Resend email
        </button>
      </div>

      <footer className="mt-10 text-center text-[10px] font-bold tracking-[0.2em] text-[#44546f] uppercase">
        H-PRO WORKSPACE
      </footer>
    </div>
  );
}
