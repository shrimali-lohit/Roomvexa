"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Loader2, ShieldCheck } from "lucide-react";
import {
  DEMO_OWNER_ACCOUNT,
  getDemoAuthDisabledError,
  getDemoAuthSession,
  isDemoAuthAllowed,
  setDemoAuthSession,
} from "@/lib/demo-auth";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const OTP_LENGTH = 6;
const RESEND_INITIAL_SECONDS = 30;

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext) return "/onboarding";
  if (
    !rawNext.startsWith("/") ||
    rawNext.startsWith("//") ||
    rawNext.startsWith("/\\")
  ) {
    return "/onboarding";
  }
  if (
    rawNext === "/login" ||
    rawNext.startsWith("/login?") ||
    rawNext === "/signup" ||
    rawNext.startsWith("/signup?") ||
    rawNext === "/verify-phone" ||
    rawNext.startsWith("/verify-phone?")
  ) {
    return "/onboarding";
  }
  return rawNext;
}

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function VerifyPhoneContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const phoneFromQuery = searchParams.get("phone")?.trim() ?? "";
  const safeNext = getSafeNextPath(searchParams.get("next"));
  const roleParam = searchParams.get("role");
  const isDemoParam = searchParams.get("demo") === "1";
  const demoAllowed = isDemoAuthAllowed();
  const demoSession = demoAllowed ? getDemoAuthSession() : null;
  const isDemoFlow = demoAllowed && (isDemoParam || Boolean(demoSession));

  const [phone, setPhone] = useState(phoneFromQuery);
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(RESEND_INITIAL_SECONDS);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Resolve phone from active Supabase session metadata if not passed in query string
  useEffect(() => {
    if (phoneFromQuery) return;
    let active = true;
    const supabase = createClient();
    void supabase.auth.getUser().then(({ data }) => {
      if (!active || !data.user) return;
      const sessionPhone =
        data.user.phone ||
        (typeof data.user.user_metadata?.phone === "string"
          ? data.user.user_metadata.phone
          : "");
      if (sessionPhone) {
        setPhone(sessionPhone);
      }
    });
    return () => {
      active = false;
    };
  }, [phoneFromQuery]);

  // Countdown timer for Resend OTP
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const backHref = (() => {
    const params = new URLSearchParams();
    if (roleParam) params.set("role", roleParam);
    if (safeNext !== "/onboarding") params.set("next", safeNext);
    const qs = params.toString();
    return qs ? `/signup?${qs}` : "/signup";
  })();

  const handleDigitChange = (index: number, rawValue: string) => {
    setErrorMessage(null);
    setInfoMessage(null);
    const digitsOnly = rawValue.replace(/\D/g, "");

    if (!digitsOnly) {
      setOtp((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    // Handle multi-digit input (e.g. mobile autofill or paste into a single box)
    if (digitsOnly.length > 1) {
      const chars = digitsOnly.slice(0, OTP_LENGTH).split("");
      setOtp((prev) => {
        const next = [...prev];
        chars.forEach((ch, offset) => {
          if (index + offset < OTP_LENGTH) {
            next[index + offset] = ch;
          }
        });
        return next;
      });
      const focusIdx = Math.min(index + chars.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setOtp((prev) => {
      const next = [...prev];
      next[index] = digitsOnly;
      return next;
    });

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace") {
      if (otp[index]) {
        setOtp((prev) => {
          const next = [...prev];
          next[index] = "";
          return next;
        });
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
        setOtp((prev) => {
          const next = [...prev];
          next[index - 1] = "";
          return next;
        });
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;

    const chars = pasted.slice(0, OTP_LENGTH).split("");
    const next = Array(OTP_LENGTH).fill("");
    chars.forEach((ch, i) => {
      next[i] = ch;
    });
    setOtp(next);
    const focusIdx = Math.min(chars.length - 1, OTP_LENGTH - 1);
    inputRefs.current[Math.max(0, focusIdx)]?.focus();
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifying || resending) return;
    setErrorMessage(null);
    setInfoMessage(null);

    const token = otp.join("");
    if (token.length !== OTP_LENGTH || !/^\d{6}$/.test(token)) {
      setErrorMessage("Please enter the complete 6-digit OTP.");
      return;
    }

    if (isDemoParam && !demoAllowed) {
      setErrorMessage(getDemoAuthDisabledError());
      return;
    }

    if (isDemoFlow) {
      if (token !== DEMO_OWNER_ACCOUNT.otp) {
        setErrorMessage(
          `Invalid demo OTP. Enter ${DEMO_OWNER_ACCOUNT.otp} to continue.`
        );
        return;
      }
      const activeDemo = demoSession ?? {
        email: DEMO_OWNER_ACCOUNT.email,
        name: DEMO_OWNER_ACCOUNT.name,
        phone: phone.trim() || DEMO_OWNER_ACCOUNT.phone,
        role: "owner" as const,
        phoneVerified: true,
        createdAt: new Date().toISOString(),
      };
      setDemoAuthSession({ ...activeDemo, phoneVerified: true });
      router.push(safeNext);
      return;
    }

    if (!phone.trim()) {
      setErrorMessage(
        "No registered phone number was found for verification. Please sign up or sign in again."
      );
      return;
    }

    setVerifying(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({
        phone: phone.trim(),
        token,
        type: "sms",
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to verify OTP."
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || resending || verifying) return;
    setErrorMessage(null);
    setInfoMessage(null);

    if (isDemoFlow) {
      setSecondsLeft(RESEND_INITIAL_SECONDS);
      setOtp(Array(OTP_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
      setInfoMessage(`Demo OTP resent. Use ${DEMO_OWNER_ACCOUNT.otp}.`);
      return;
    }

    if (!phone.trim()) {
      setErrorMessage("No registered phone number available to resend OTP.");
      return;
    }

    setResending(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        phone: phone.trim(),
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setSecondsLeft(RESEND_INITIAL_SECONDS);
      setOtp(Array(OTP_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
      setInfoMessage("A new 6-digit OTP has been sent.");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to resend OTP right now."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-[380px] rounded-3xl border border-slate-200/80 bg-white px-6 py-6 shadow-xs sm:px-7">
        {/* 1. Back Arrow */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href={backHref}
            aria-label="Back"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          {isDemoFlow && (
            <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-bold text-[#1D4ED8]">
              LOCAL DEMO MODE
            </span>
          )}
        </div>

        {/* 2. Centered Shield-with-Check Icon */}
        <div className="mt-1 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
            <ShieldCheck className="h-6 w-6" />
          </div>

          {/* 3. Heading */}
          <h1 className="mt-4 text-lg font-bold tracking-tight text-slate-900">
            Verify your phone
          </h1>

          {/* 4. Subtitle */}
          <p className="mt-1.5 text-xs text-slate-500">
            Enter the 6-digit OTP sent to
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-800">
            {phone || "your registered phone number"}
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-center text-xs text-red-700"
          >
            {errorMessage}
          </div>
        )}

        {infoMessage && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-center text-xs text-[#1E293B]"
          >
            {infoMessage}
          </div>
        )}

        {/* 5. Six Separate OTP Input Boxes */}
        <form onSubmit={handleVerify} noValidate className="mt-5 space-y-5">
          <div
            className="grid grid-cols-6 gap-2 justify-items-center"
            role="group"
            aria-label="6-digit verification code"
          >
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={1}
                aria-label={`OTP digit ${index + 1}`}
                value={digit}
                disabled={verifying || resending}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className={cn(
                  "h-11 w-full rounded-xl border border-slate-200 bg-white text-center text-base font-semibold text-slate-900 transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50 disabled:opacity-60",
                  digit && "border-slate-300"
                )}
              />
            ))}
          </div>

          {/* 6. Resend OTP Countdown */}
          <div className="text-center text-xs text-slate-500">
            {secondsLeft > 0 ? (
              <span>Resend OTP in {formatCountdown(secondsLeft)}</span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || verifying}
                className="font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer disabled:opacity-60"
              >
                {resending ? "Sending OTP..." : "Resend OTP"}
              </button>
            )}
          </div>

          {/* 7. Full-width Blue Button */}
          <button
            type="submit"
            disabled={verifying || resending}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {verifying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Verify & Continue"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function VerifyPhonePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <VerifyPhoneContent />
    </Suspense>
  );
}
