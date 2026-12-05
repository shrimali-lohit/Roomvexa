"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface WEB017RecoveryFormProps {
  onRequestAccepted?: () => void;
}

const GENERIC_SUCCESS_MESSAGE =
  "If an account exists for this email address, password reset instructions will be sent.";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildTrustedRecoveryRedirect(): string {
  const origin = window.location.origin;
  return `${origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`;
}

function classifyRecoveryError(rawMessage: string | undefined, status?: number): {
  showGenericSuccess?: boolean;
  errorMessage?: string;
} {
  const lower = (rawMessage ?? "").toLowerCase();

  // Never reveal whether an account exists or is unconfirmed
  if (
    lower.includes("user not found") ||
    lower.includes("email not confirmed") ||
    lower.includes("no user")
  ) {
    return { showGenericSuccess: true };
  }

  if (
    status === 429 ||
    lower.includes("rate limit") ||
    lower.includes("too many requests") ||
    lower.includes("over_email_send_rate_limit") ||
    lower.includes("for security purposes") ||
    lower.includes("only request this after")
  ) {
    return {
      errorMessage:
        "Too many password reset requests were made recently. Please wait a moment and try again.",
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
        "Unable to reach the authentication service. Please check your connection and try again.",
    };
  }

  if (
    lower.includes("unable to validate email") ||
    (lower.includes("invalid") && lower.includes("email"))
  ) {
    return {
      errorMessage: "Please enter a valid email address.",
    };
  }

  if (lower.includes("redirect") && (lower.includes("allow") || lower.includes("invalid"))) {
    return {
      errorMessage:
        "Password recovery redirect URL is not permitted by the authentication server configuration.",
    };
  }

  return {
    errorMessage:
      "Unable to process your password reset request right now. Please try again shortly.",
  };
}

/**
 * Real Supabase Auth recovery request form for WEB-017 (/forgot-password).
 */
export function WEB017RecoveryForm({ onRequestAccepted }: WEB017RecoveryFormProps) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const redirectTo = buildTrustedRecoveryRedirect();

      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo,
      });

      if (error) {
        const classified = classifyRecoveryError(error.message, error.status);
        if (classified.showGenericSuccess) {
          setSuccessMessage(GENERIC_SUCCESS_MESSAGE);
          onRequestAccepted?.();
          return;
        }
        setErrorMessage(
          classified.errorMessage ??
            "Unable to process your password reset request right now. Please try again shortly."
        );
        return;
      }

      setSuccessMessage(GENERIC_SUCCESS_MESSAGE);
      onRequestAccepted?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      const classified = classifyRecoveryError(message);
      setErrorMessage(
        classified.errorMessage ??
          "Unable to reach the authentication service. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {successMessage ? (
        <div
          className="web-017-alert web-017-success"
          id="web-017-success"
          role="status"
          aria-live="polite"
        >
          {successMessage}
        </div>
      ) : null}

      {errorMessage ? (
        <div className="web-017-alert web-017-error" id="web-017-error" role="alert">
          {errorMessage}
        </div>
      ) : null}

      <form id="web-017-reset-form" onSubmit={handleSubmit} noValidate>
        <div className="web-017-field">
          <label htmlFor="web-017-email">Registered email address</label>
          <input
            id="web-017-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
          />
        </div>

        <button className="web-017-submit" type="submit" disabled={submitting}>
          {submitting
            ? "Sending instructions..."
            : successMessage
              ? "Resend reset instructions →"
              : "Send reset instructions →"}
        </button>

        <div className="web-017-hint">
          For security, the live service avoids revealing whether an email address
          has an account.
        </div>
      </form>
    </>
  );
}
