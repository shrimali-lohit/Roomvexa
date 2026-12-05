import React from "react";
import Link from "next/link";
import "./web-017.css";
import { WEB017Header } from "./WEB017Header";
import { WEB017IntroSection } from "./WEB017IntroSection";
import { WEB017ResetPasswordForm } from "./WEB017ResetPasswordForm";
import { WEB017Footer } from "./WEB017Footer";

interface WEB017ResetPasswordPageProps {
  initialErrorCode?: string | null;
  hasRecoveryMarker?: boolean;
}

/**
 * Isolated root composition for WEB-017 Reset Password (/reset-password).
 */
export function WEB017ResetPasswordPage({
  initialErrorCode = null,
  hasRecoveryMarker = false,
}: WEB017ResetPasswordPageProps) {
  return (
    <div className="web-017-root">
      <WEB017Header />
      <main className="web-017-main">
        <WEB017IntroSection
          activeStep={3}
          heading="Choose a strong new password."
          description="Verify your recovery session and set a new password to regain access to your Roomvexa workspace."
        />
        <section className="web-017-card">
          <div className="web-017-icon" aria-hidden="true">
            🔒
          </div>
          <div className="web-017-eyebrow">Password reset</div>
          <h2>Set new password</h2>
          <p className="web-017-sub">
            Create a new password for your registered Roomvexa account.
          </p>

          <WEB017ResetPasswordForm
            initialErrorCode={initialErrorCode}
            hasRecoveryMarker={hasRecoveryMarker}
          />

          <div className="web-017-back">
            ← <Link href="/login">Back to sign in</Link>
          </div>
          <div className="web-017-secure">
            🔒 Password updates are verified directly against your active
            recovery session.
          </div>
        </section>
      </main>
      <WEB017Footer />
    </div>
  );
}
