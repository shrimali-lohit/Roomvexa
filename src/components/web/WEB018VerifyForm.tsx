"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { usePGStore } from "@/context/pg-store";
import {
  clearPendingEmailVerification,
  readPendingEmailVerification,
  type PendingEmailVerification,
} from "./web018-pending-verification";

interface WEB018VerifyFormProps {
  onVerified?: () => void;
}

type VerifyStatus = "checking" | "ready" | "verified";

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;
const GENERIC_RESEND_MESSAGE =
  "If an unconfirmed account exists for this email, a fresh verification code has been requested.";

function buildEmailRedirectUrl(nextPath: string): string {
  const origin = window.location.origin;
  if (nextPath === "/") {
    return `${origin}/auth/callback`;
  }
  return `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
}

function classifyVerifyOtpError(
  rawMessage: string | undefined,
  status?: number
): string {
  const lower = (rawMessage ?? "").toLowerCase();

  if (
    status === 429 ||
    lower.includes("rate limit") ||
    lower.includes("too many") ||
    lower.includes("security purposes") ||
    lower.includes("only request this after")
  ) {
    return "Too many verification attempts. Please wait a moment before trying again.";
  }

  if (lower.includes("expired")) {
    return "This verification code has expired. Please request a fresh code below.";
  }

  if (lower.includes("already") || lower.includes("confirmed")) {
    return "This verification code has already been used or your email is already verified. Try signing in or request a new code.";
  }

  if (
    lower.includes("invalid") ||
    lower.includes("otp") ||
    lower.includes("token")
  ) {
    return "The verification code is invalid or expired. Please double-check the 6 digits and try again.";
  }

  if (
    lower.includes("failed to fetch") ||
    lower.includes("network") ||
    lower.includes("load failed") ||
    lower.includes("timeout")
  ) {
    return "Unable to reach the verification service. Please check your connection and try again.";
  }

  return "Unable to verify your email right now. Please try again or request a new code.";
}

function classifyResendError(
  rawMessage: string | undefined,
  status?: number
): { showGenericSuccess?: boolean; errorMessage?: string } {
  const lower = (rawMessage ?? "").toLowerCase();

  // Protect against email enumeration on unauthenticated resend calls
  if (
    lower.includes("already confirmed") ||
    lower.includes("already registered") ||
    lower.includes("user not found") ||
    lower.includes("no user")
  ) {
    return { showGenericSuccess: true };
  }

  if (
    status === 429 ||
    lower.includes("rate limit") ||
    lower.includes("too many") ||
    lower.includes("over_email_send_rate_limit") ||
    lower.includes("for security purposes") ||
    lower.includes("only request this after")
  ) {
    return {
      errorMessage:
        "Too many resend requests were made recently. Please wait before requesting another code.",
    };
  }

  if (
    lower.includes("failed to fetch") ||
    lower.includes("network") ||
    lower.includes("load failed") ||
    lower.includes("timeout")
  ) {
    return {
      errorMessage:
        "Unable to reach the verification service. Please check your connection and try again.",
    };
  }

  return {
    errorMessage:
      "Unable to send a new verification code right now. Please try again shortly.",
  };
}

/**
 * Interactive 6-digit Supabase Email OTP verification & resend form for WEB-018 (/verify-email).
 */
export function WEB018VerifyForm({ onVerified }: WEB018VerifyFormProps) {
  const router = useRouter();
  const { setRole } = usePGStore();

  const [status, setStatus] = useState<VerifyStatus>("checking");
  const [pending, setPending] = useState<PendingEmailVerification | null>(null);
  const [verifiedNextPath, setVerifiedNextPath] = useState<string>("/onboarding");
  const [otp, setOtp] = useState<string[]>(() => Array(OTP_LENGTH).fill(""));
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [sessionMismatch, setSessionMismatch] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const onVerifiedRef = useRef(onVerified);

  useEffect(() => {
    onVerifiedRef.current = onVerified;
  }, [onVerified]);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    const initialize = async () => {
      const stored = readPendingEmailVerification();
      if (!stored) {
        router.replace("/signup?notice=verify_email_required");
        return;
      }

      try {
        const supabase = createClient();

        const handleConfirmedSession = (user: {
          email?: string | null;
          email_confirmed_at?: string | null;
          confirmed_at?: string | null;
        }) => {
          if (cancelled) return;
          const isConfirmed = Boolean(
            user.email_confirmed_at || user.confirmed_at
          );
          if (!isConfirmed) return;

          const sessionEmail = user.email?.trim().toLowerCase() ?? "";
          if (sessionEmail && sessionEmail === stored.email.toLowerCase()) {
            clearPendingEmailVerification();
            setRole(stored.role);
            setPending(stored);
            setVerifiedNextPath(stored.nextPath);
            setSessionMismatch(false);
            setErrorMessage(null);
            setSuccessMessage(
              "Your email has been verified! Continuing to your workspace..."
            );
            setStatus("verified");
            onVerifiedRef.current?.();
            return;
          }

          setSessionMismatch(true);
        };

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
          if (cancelled) return;
          if (
            (event === "SIGNED_IN" || event === "USER_UPDATED") &&
            session?.user
          ) {
            handleConfirmedSession(session.user);
          }
        });
        unsubscribe = () => subscription.unsubscribe();

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (cancelled) return;

        if (user) {
          const isConfirmed = Boolean(
            user.email_confirmed_at || user.confirmed_at
          );
          const sessionEmail = user.email?.trim().toLowerCase() ?? "";
          if (
            isConfirmed &&
            sessionEmail &&
            sessionEmail === stored.email.toLowerCase()
          ) {
            handleConfirmedSession(user);
            return;
          }
          if (sessionEmail && sessionEmail !== stored.email.toLowerCase()) {
            setSessionMismatch(true);
          }
        }

        setPending(stored);
        setVerifiedNextPath(stored.nextPath);
        setStatus("ready");
      } catch {
        if (!cancelled) {
          setPending(stored);
          setVerifiedNextPath(stored.nextPath);
          setStatus("ready");
        }
      }
    };

    void initialize();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [router, setRole]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    if (status !== "verified") return;
    const timer = window.setTimeout(() => {
      router.push(verifiedNextPath);
      router.refresh();
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [status, verifiedNextPath, router]);

  const handleDigitChange = (index: number, rawValue: string) => {
    if (verifying || resending || status !== "ready") return;
    setErrorMessage(null);
    setSuccessMessage(null);

    const digitsOnly = rawValue.replace(/\D/g, "");
    if (!digitsOnly) {
      setOtp((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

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
    if (verifying || resending || status !== "ready") return;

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
    if (verifying || resending || status !== "ready") return;
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const pastedDigits = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pastedDigits) return;

    const chars = pastedDigits.slice(0, OTP_LENGTH).split("");
    const next = Array(OTP_LENGTH).fill("");
    chars.forEach((ch, idx) => {
      next[idx] = ch;
    });
    setOtp(next);

    const focusIdx = Math.min(chars.length - 1, OTP_LENGTH - 1);
    inputRefs.current[Math.max(0, focusIdx)]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (verifying || resending || status !== "ready" || !pending) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    const token = otp.join("");
    if (token.length !== OTP_LENGTH || !/^\d{6}$/.test(token)) {
      setErrorMessage("Please enter the complete 6-digit verification code.");
      return;
    }

    setVerifying(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.verifyOtp({
        email: pending.email,
        token,
        type: "signup",
      });

      if (error) {
        setErrorMessage(classifyVerifyOtpError(error.message, error.status));
        return;
      }

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setErrorMessage(
          "Unable to confirm your verification session. Please sign in or request a new code."
        );
        return;
      }

      const authenticatedEmail = user.email?.trim().toLowerCase() ?? "";
      if (
        !authenticatedEmail ||
        authenticatedEmail !== pending.email.toLowerCase()
      ) {
        setErrorMessage(
          "Verified session does not match the pending signup email. Please sign in to continue."
        );
        return;
      }

      const isConfirmed = Boolean(
        user.email_confirmed_at || user.confirmed_at || data.session
      );
      if (!isConfirmed) {
        setErrorMessage(
          "Email confirmation is still pending. Please verify with your latest code."
        );
        return;
      }

      const targetPath = pending.nextPath;
      const targetRole = pending.role;

      clearPendingEmailVerification();
      setOtp(Array(OTP_LENGTH).fill(""));
      setRole(targetRole);
      setVerifiedNextPath(targetPath);
      setSessionMismatch(false);
      setSuccessMessage("Email verified! Redirecting to your workspace...");
      setStatus("verified");
      onVerifiedRef.current?.();
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : undefined;
      setErrorMessage(classifyVerifyOtpError(rawMessage));
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (
      cooldownSeconds > 0 ||
      resending ||
      verifying ||
      status !== "ready" ||
      !pending
    ) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setResending(true);

    try {
      const supabase = createClient();
      const emailRedirectTo = buildEmailRedirectUrl(pending.nextPath);

      const { error } = await supabase.auth.resend({
        type: "signup",
        email: pending.email,
        options: { emailRedirectTo },
      });

      if (error) {
        const classified = classifyResendError(error.message, error.status);
        if (classified.showGenericSuccess) {
          setCooldownSeconds(RESEND_COOLDOWN_SECONDS);
          setOtp(Array(OTP_LENGTH).fill(""));
          inputRefs.current[0]?.focus();
          setSuccessMessage(GENERIC_RESEND_MESSAGE);
          return;
        }
        setErrorMessage(
          classified.errorMessage ??
            "Unable to send a new verification code right now. Please try again shortly."
        );
        return;
      }

      setCooldownSeconds(RESEND_COOLDOWN_SECONDS);
      setOtp(Array(OTP_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
      setSuccessMessage(GENERIC_RESEND_MESSAGE);
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : undefined;
      const classified = classifyResendError(rawMessage);
      setErrorMessage(
        classified.errorMessage ??
          "Unable to reach the verification service. Please check your connection and try again."
      );
    } finally {
      setResending(false);
    }
  };

  if (status === "checking") {
    return (
      <div
        className="web-018-alert web-018-neutral"
        role="status"
        aria-live="polite"
      >
        Preparing your email verification step...
      </div>
    );
  }

  if (status === "verified") {
    return (
      <>
        {pending ? (
          <div className="web-018-email" id="web-018-email-display">
            {pending.email}
          </div>
        ) : null}

        <div
          className="web-018-alert web-018-success"
          id="web-018-success"
          role="status"
          aria-live="polite"
        >
          {successMessage ??
            "Your email has been verified! Continuing to your workspace..."}
        </div>

        <Link className="web-018-cta-link" href={verifiedNextPath}>
          Continue to workspace →
        </Link>
      </>
    );
  }

  return (
    <>
      {pending ? (
        <div className="web-018-email" id="web-018-email-display">
          {pending.email}
        </div>
      ) : null}

      {sessionMismatch ? (
        <div className="web-018-alert web-018-neutral" role="status">
          Another account session is currently active in this browser. Enter the
          6-digit verification code sent to this email address to confirm your
          new workspace account.
        </div>
      ) : null}

      {successMessage ? (
        <div
          className="web-018-alert web-018-success"
          id="web-018-success"
          role="status"
          aria-live="polite"
        >
          {successMessage}
        </div>
      ) : null}

      {errorMessage ? (
        <div
          className="web-018-alert web-018-error"
          id="web-018-error"
          role="alert"
        >
          {errorMessage}
        </div>
      ) : null}

      <form id="web-018-verify-form" onSubmit={handleSubmit} noValidate>
        <div
          className="web-018-code"
          role="group"
          aria-label="Six digit verification code"
        >
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              id={`web-018-otp-${index}`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              aria-label={`Digit ${index + 1}`}
              value={digit}
              onChange={(e) => handleDigitChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              disabled={verifying || resending}
              required
            />
          ))}
        </div>

        <p className="web-018-hint">
          Enter the 6-digit code from your verification email, or click the
          confirmation link in your inbox.
        </p>

        <button
          className="web-018-submit"
          type="submit"
          disabled={verifying || resending}
        >
          {verifying ? "Verifying email..." : "Verify email →"}
        </button>
      </form>

      <div className="web-018-resend">
        Didn&apos;t receive a code?{" "}
        <button
          type="button"
          id="web-018-resend"
          onClick={handleResend}
          disabled={cooldownSeconds > 0 || resending || verifying}
        >
          {resending
            ? "Sending..."
            : cooldownSeconds > 0
              ? `Resend code (${cooldownSeconds}s)`
              : "Resend code"}
        </button>
      </div>

      <div className="web-018-back">
        Wrong email address?{" "}
        <Link href="/signup" onClick={() => clearPendingEmailVerification()}>
          Go back to account setup
        </Link>
      </div>
    </>
  );
}
