import React from "react";
import { WEB018VerifyForm } from "./WEB018VerifyForm";

interface WEB018VerifyCardProps {
  onVerified?: () => void;
}

/**
 * Right email verification card container for WEB-018 (/verify-email).
 */
export function WEB018VerifyCard({ onVerified }: WEB018VerifyCardProps) {
  return (
    <section className="web-018-card">
      <div className="web-018-icon" aria-hidden="true">
        ✉
      </div>
      <div className="web-018-eyebrow">Email confirmation</div>
      <h2>Check your inbox</h2>
      <p className="web-018-sub">
        We&apos;ve prepared a verification step for the email address below.
      </p>

      <WEB018VerifyForm onVerified={onVerified} />

      <div className="web-018-secure">
        🔒 Verification uses expiring, single-use tokens and resend rate limits.
      </div>
    </section>
  );
}
