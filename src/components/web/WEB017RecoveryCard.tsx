import React from "react";
import Link from "next/link";
import { WEB017RecoveryForm } from "./WEB017RecoveryForm";

interface WEB017RecoveryCardProps {
  onRequestAccepted?: () => void;
}

/**
 * Right recovery request card container for WEB-017 (/forgot-password).
 */
export function WEB017RecoveryCard({ onRequestAccepted }: WEB017RecoveryCardProps) {
  return (
    <section className="web-017-card">
      <div className="web-017-icon" aria-hidden="true">
        ↗
      </div>
      <div className="web-017-eyebrow">Forgot password</div>
      <h2>Reset your password</h2>
      <p className="web-017-sub">
        We&apos;ll send password reset instructions to your registered email
        address.
      </p>

      <WEB017RecoveryForm onRequestAccepted={onRequestAccepted} />

      <div className="web-017-back">
        ← <Link href="/login">Back to sign in</Link>
      </div>
      <div className="web-017-secure">
        🔒 Password reset links are single-use, time-limited and securely
        generated.
      </div>
    </section>
  );
}
