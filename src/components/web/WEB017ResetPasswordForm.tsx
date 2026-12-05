"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface WEB017ResetPasswordFormProps {
  initialErrorCode?: string | null;
  hasRecoveryMarker?: boolean;
}

type SessionState = "checking" | "ready" | "invalid" | "success";

const MIN_PASSWORD_LENGTH = 6;
const RECOVERY_COOKIE_NAME = "roomvexa_recovery_pending";

function getRecoveryInvalidMessage(errorCode?: string | null): string {
  switch (errorCode) {
    case "recovery_pkce":
      return "Please open the password reset link in the same browser where you requested it, or request a new reset link.";
    case "recovery_expired":
      return "This password reset link is invalid or has expired. Please request a new reset link to continue.";
    case "recovery_unavailable":
      return "Authentication service is temporarily unavailable. Please try requesting a reset link again shortly.";
    case "recovery_missing":
    case "recovery_invalid":
    default:
      return "Your password recovery session is missing, invalid, or has expired. Please request a new reset link.";
  }
}

function classifyUpdateError(rawMessage: string | undefined): {
  sessionExpired?: boolean;
  errorMessage: string;
} {
  const lower = (rawMessage ?? "").toLowerCase();

  if (
    lower.includes("session") ||
    lower.includes("jwt") ||
    lower.includes("expired") ||
    lower.includes("not authenticated") ||
    lower.includes("invalid claim")
  ) {
    return {
      sessionExpired: true,
      errorMessage:
        "Your recovery session has expired. Please request a new password reset link.",
    };
  }

  if (lower.includes("different from the old password") || lower.includes("same password")) {
    return {
      errorMessage:
        "Please choose a new password that is different from your current password.",
    };
  }

  if (lower.includes("weak") || lower.includes("at least") || lower.includes("length")) {
    return {
      errorMessage: `Password must be at least ${MIN_PASSWORD_LENGTH} characters and meet security requirements.`,
    };
  }

  if (lower.includes("reauthentication") || lower.includes("recent")) {
    return {
      sessionExpired: true,
      errorMessage:
        "For your security, please request a fresh password reset link before updating your password.",
    };
  }

  if (
    lower.includes("failed to fetch") ||
    lower.includes("network") ||
    lower.includes("load failed")
  ) {
    return {
      errorMessage:
        "Unable to reach the authentication service. Please check your connection and try again.",
    };
  }

  return {
    errorMessage:
      "Unable to update your password right now. Please try again or request a new reset link.",
  };
}

function clearRecoveryMarkerCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${RECOVERY_COOKIE_NAME}=; Path=/reset-password; Max-Age=0; SameSite=Lax`;
}

/**
 * Validated recovery session + Supabase updateUser password form for WEB-017 (/reset-password).
 */
export function WEB017ResetPasswordForm({
  initialErrorCode = null,
  hasRecoveryMarker = false,
}: WEB017ResetPasswordFormProps) {
  const router = useRouter();
  const [sessionState, setSessionState] = useState<SessionState>(
    initialErrorCode ? "invalid" : "checking"
  );
  const [sessionError, setSessionError] = useState<string | null>(
    initialErrorCode ? getRecoveryInvalidMessage(initialErrorCode) : null
  );
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialErrorCode) {
      clearRecoveryMarkerCookie();
      return;
    }

    let cancelled = false;
    let passwordRecoveryEventSeen = false;
    let unsubscribe: (() => void) | null = null;

    const verifyRecoverySession = async () => {
      try {
        const supabase = createClient();

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
          if (cancelled) return;
          if (event === "PASSWORD_RECOVERY" && session?.user) {
            passwordRecoveryEventSeen = true;
            setSessionError(null);
            setSessionState("ready");
          }
        });
        unsubscribe = () => subscription.unsubscribe();

        const hashParams =
          typeof window !== "undefined" && window.location.hash
            ? new URLSearchParams(window.location.hash.replace(/^#/, ""))
            : null;
        const hashError = hashParams?.get("error") ?? hashParams?.get("error_code");

        if (hashError) {
          window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}`
          );
          if (!cancelled) {
            clearRecoveryMarkerCookie();
            setSessionError(getRecoveryInvalidMessage("recovery_expired"));
            setSessionState("invalid");
          }
          return;
        }

        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (cancelled) return;

        if (error || !user) {
          clearRecoveryMarkerCookie();
          setSessionError(getRecoveryInvalidMessage("recovery_invalid"));
          setSessionState("invalid");
          return;
        }

        const hasClientCookieMarker =
          typeof document !== "undefined" &&
          document.cookie
            .split(";")
            .some((part) => part.trim() === `${RECOVERY_COOKIE_NAME}=1`);

        if (!hasRecoveryMarker && !hasClientCookieMarker && !passwordRecoveryEventSeen) {
          setSessionError(getRecoveryInvalidMessage("recovery_missing"));
          setSessionState("invalid");
          return;
        }

        setSessionError(null);
        setSessionState("ready");
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message.toLowerCase() : "";
          const errorCode = message.includes("environment variables")
            ? "recovery_unavailable"
            : "recovery_invalid";
          setSessionError(getRecoveryInvalidMessage(errorCode));
          setSessionState("invalid");
        }
      }
    };

    void verifyRecoverySession();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [initialErrorCode, hasRecoveryMarker]);

  useEffect(() => {
    if (sessionState !== "success") return;
    const timer = window.setTimeout(() => {
      router.replace("/login?reset=success");
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [sessionState, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || sessionState !== "ready") return;

    setFormError(null);

    if (!newPassword) {
      setFormError("Please enter a new password.");
      return;
    }

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setFormError(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
      );
      return;
    }

    if (!confirmPassword) {
      setFormError("Please confirm your new password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setFormError("Passwords do not match. Please re-enter both fields.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
        error: sessionCheckError,
      } = await supabase.auth.getUser();

      if (sessionCheckError || !user) {
        clearRecoveryMarkerCookie();
        setSessionError(getRecoveryInvalidMessage("recovery_expired"));
        setSessionState("invalid");
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        const classified = classifyUpdateError(updateError.message);
        if (classified.sessionExpired) {
          clearRecoveryMarkerCookie();
          setSessionError(classified.errorMessage);
          setSessionState("invalid");
          return;
        }
        setFormError(classified.errorMessage);
        return;
      }

      clearRecoveryMarkerCookie();
      setNewPassword("");
      setConfirmPassword("");
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setSessionState("success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : undefined;
      setFormError(classifyUpdateError(msg).errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (sessionState === "checking") {
    return (
      <div
        className="web-017-alert web-017-neutral"
        role="status"
        aria-live="polite"
      >
        Verifying your password recovery session...
      </div>
    );
  }

  if (sessionState === "invalid") {
    return (
      <>
        <div
          className="web-017-alert web-017-error"
          id="web-017-session-error"
          role="alert"
        >
          {sessionError ?? getRecoveryInvalidMessage()}
        </div>
        <Link className="web-017-cta-link" href="/forgot-password">
          Request a new reset link →
        </Link>
      </>
    );
  }

  if (sessionState === "success") {
    return (
      <>
        <div
          className="web-017-alert web-017-success"
          id="web-017-reset-success"
          role="status"
          aria-live="polite"
        >
          Your password has been updated successfully. Redirecting you to sign
          in...
        </div>
        <Link className="web-017-cta-link" href="/login?reset=success">
          Continue to sign in →
        </Link>
      </>
    );
  }

  return (
    <>
      {formError ? (
        <div
          className="web-017-alert web-017-error"
          id="web-017-reset-error"
          role="alert"
        >
          {formError}
        </div>
      ) : null}

      <form id="web-017-update-form" onSubmit={handleSubmit} noValidate>
        <div className="web-017-field">
          <label htmlFor="web-017-new-password">New password</label>
          <div className="web-017-password">
            <input
              id="web-017-new-password"
              name="newPassword"
              type={showNewPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={submitting}
            />
            <button
              type="button"
              className="web-017-toggle"
              id="web-017-toggle-new"
              aria-label={
                showNewPassword ? "Hide new password" : "Show new password"
              }
              aria-pressed={showNewPassword}
              onClick={() => setShowNewPassword((prev) => !prev)}
              disabled={submitting}
            >
              {showNewPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="web-017-field">
          <label htmlFor="web-017-confirm-password">Confirm new password</label>
          <div className="web-017-password">
            <input
              id="web-017-confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={submitting}
            />
            <button
              type="button"
              className="web-017-toggle"
              id="web-017-toggle-confirm"
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              aria-pressed={showConfirmPassword}
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              disabled={submitting}
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <button className="web-017-submit" type="submit" disabled={submitting}>
          {submitting ? "Updating password..." : "Update password →"}
        </button>

        <div className="web-017-hint">
          Use at least {MIN_PASSWORD_LENGTH} characters matching your Roomvexa
          account security policy.
        </div>
      </form>
    </>
  );
}
