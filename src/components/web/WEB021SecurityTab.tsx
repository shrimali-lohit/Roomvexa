"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type MfaStatus = "loading" | "enrolled" | "not_enrolled" | "unavailable";

const MIN_PASSWORD_LENGTH = 6;

function classifyPasswordChangeError(rawMessage: string | undefined): {
  requiresReauth?: boolean;
  message: string;
} {
  const lower = (rawMessage ?? "").toLowerCase();

  if (lower.includes("reauthentication") || lower.includes("recent")) {
    return {
      requiresReauth: true,
      message:
        "For your security, please use the password recovery flow to reauthenticate and set a new password.",
    };
  }

  if (lower.includes("different from the old password") || lower.includes("same password")) {
    return {
      message:
        "Please choose a new password that is different from your current password.",
    };
  }

  if (lower.includes("weak") || lower.includes("at least") || lower.includes("length")) {
    return {
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters and meet security requirements.`,
    };
  }

  if (lower.includes("session") || lower.includes("not authenticated")) {
    return {
      message: "Your session has expired. Please sign in again.",
    };
  }

  if (lower.includes("failed to fetch") || lower.includes("network")) {
    return {
      message:
        "Unable to reach the authentication service. Please check your connection and try again.",
    };
  }

  return {
    message:
      "Unable to update your password right now. You can also reset your password via email recovery.",
  };
}

/**
 * Section C: Password update via Supabase Auth, real MFA factor status check, and honest session notice.
 */
export function WEB021SecurityTab() {
  const [passwordFormOpen, setPasswordFormOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);
  const [showRecoveryLink, setShowRecoveryLink] = useState(false);

  const [mfaStatus, setMfaStatus] = useState<MfaStatus>("loading");
  const [mfaCount, setMfaCount] = useState(0);
  const [mfaError, setMfaError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadMfaFactors = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.mfa.listFactors();
        if (cancelled) return;

        if (error || !data) {
          setMfaError("Unable to check two-factor authentication status right now.");
          setMfaStatus("unavailable");
          return;
        }

        const verifiedCount = (data.all ?? []).filter(
          (factor) => factor.status === "verified"
        ).length;

        setMfaCount(verifiedCount);
        setMfaStatus(verifiedCount > 0 ? "enrolled" : "not_enrolled");
      } catch {
        if (!cancelled) {
          setMfaError("Two-factor authentication check is currently unavailable.");
          setMfaStatus("unavailable");
        }
      }
    };

    void loadMfaFactors();

    return () => {
      cancelled = true;
    };
  }, []);

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    setPwError(null);
    setPwSuccess(null);
    setShowRecoveryLink(false);

    if (!newPassword) {
      setPwError("Please enter a new password.");
      return;
    }

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setPwError(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
      );
      return;
    }

    if (!confirmPassword) {
      setPwError("Please confirm your new password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwError("Passwords do not match. Please re-enter both fields.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();

      if (userErr || !user) {
        setPwError("Your session has expired. Please sign in again.");
        return;
      }

      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateErr) {
        const classified = classifyPasswordChangeError(updateErr.message);
        setPwError(classified.message);
        if (classified.requiresReauth) {
          setShowRecoveryLink(true);
        }
        return;
      }

      setNewPassword("");
      setConfirmPassword("");
      setShowNew(false);
      setShowConfirm(false);
      setPwSuccess("Your password has been updated successfully.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : undefined;
      setPwError(classifyPasswordChangeError(msg).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="web-021-panel-security"
      role="tabpanel"
      aria-labelledby="tab-security"
    >
      <div className="web-021-sectionhead">
        <h2>Password &amp; security</h2>
        <p>Manage your password and inspect your account security status.</p>
      </div>

      <div className="web-021-rowitem">
        <div>
          <b>Password</b>
          <p>
            Change your account password periodically and avoid reusing
            passwords.
          </p>
        </div>
        <button
          type="button"
          className="web-021-smallbtn"
          id="web-021-toggle-pw-form"
          aria-expanded={passwordFormOpen}
          onClick={() => {
            setPasswordFormOpen((prev) => !prev);
            setPwError(null);
            setPwSuccess(null);
          }}
        >
          {passwordFormOpen ? "Cancel" : "Change password"}
        </button>
      </div>

      {passwordFormOpen ? (
        <div className="web-021-subpanel">
          <form
            id="web-021-password-form"
            onSubmit={handlePasswordSubmit}
            noValidate
          >
            <div className="web-021-formgrid">
              <div className="web-021-field">
                <label htmlFor="web-021-new-password">New password</label>
                <div className="web-021-password">
                  <input
                    id="web-021-new-password"
                    name="newPassword"
                    type={showNew ? "text" : "password"}
                    autoComplete="new-password"
                    minLength={MIN_PASSWORD_LENGTH}
                    required
                    placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={submitting}
                  />
                  <button
                    type="button"
                    className="web-021-toggle-pw"
                    aria-label={showNew ? "Hide new password" : "Show new password"}
                    aria-pressed={showNew}
                    onClick={() => setShowNew((v) => !v)}
                    disabled={submitting}
                  >
                    {showNew ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="web-021-field">
                <label htmlFor="web-021-confirm-password">
                  Confirm new password
                </label>
                <div className="web-021-password">
                  <input
                    id="web-021-confirm-password"
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    minLength={MIN_PASSWORD_LENGTH}
                    required
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={submitting}
                  />
                  <button
                    type="button"
                    className="web-021-toggle-pw"
                    aria-label={
                      showConfirm
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    aria-pressed={showConfirm}
                    onClick={() => setShowConfirm((v) => !v)}
                    disabled={submitting}
                  >
                    {showConfirm ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
            </div>

            {pwSuccess ? (
              <div
                className="web-021-notice web-021-notice-success"
                id="web-021-password-success"
                role="status"
                aria-live="polite"
              >
                {pwSuccess}
              </div>
            ) : null}

            {pwError ? (
              <div
                className="web-021-notice web-021-notice-error"
                id="web-021-password-error"
                role="alert"
              >
                {pwError}
                {showRecoveryLink ? (
                  <div>
                    <Link
                      className="web-021-security-link"
                      href="/forgot-password"
                    >
                      Go to Forgot Password recovery →
                    </Link>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="web-021-actions">
              <Link className="web-021-btn" href="/forgot-password">
                Use email reset
              </Link>
              <button
                type="submit"
                className="web-021-btn web-021-btn-primary"
                id="web-021-save-password-btn"
                disabled={submitting}
              >
                {submitting ? "Updating..." : "Update password"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="web-021-rowitem">
        <div>
          <b>Two-factor authentication</b>
          <p>
            MFA enrollment and unenrollment UI are not yet available in this
            workspace.
            {mfaError ? ` (${mfaError})` : ""}
          </p>
        </div>
        <span
          className={`web-021-pill${mfaStatus === "enrolled" ? " web-021-pill-success" : ""}`}
          id="web-021-mfa-status"
        >
          {mfaStatus === "loading"
            ? "Checking..."
            : mfaStatus === "enrolled"
              ? `Enrolled (${mfaCount})`
              : mfaStatus === "unavailable"
                ? "Unavailable"
                : "Not configured"}
        </span>
      </div>

      <div className="web-021-rowitem">
        <div>
          <b>Active sessions</b>
          <p>Individual session management requires additional backend support.</p>
        </div>
        <span className="web-021-pill">Unavailable</span>
      </div>

      <div className="web-021-securitybox">
        <b>Security notice</b>
        <p>
          If you ever lose access to your current password, you can initiate a
          verified email reset through the account recovery flow.
        </p>
        <Link className="web-021-security-link" href="/forgot-password">
          Open password recovery →
        </Link>
      </div>
    </div>
  );
}
