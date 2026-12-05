import React from "react";
import Link from "next/link";
import { WEB015SignupForm } from "./WEB015SignupForm";

/**
 * Right signup card container with 3-step visual progress bar and login link (WEB-015).
 */
export function WEB015SignupCard() {
  return (
    <section className="web-015-card">
      <div className="web-015-cardhead">
        <div className="web-015-eyebrow">Create your account</div>
        <h2>Set up your workspace</h2>
        <p>
          Start with your details. You can configure your properties after
          account setup.
        </p>
      </div>

      <div className="web-015-progress" aria-hidden="true">
        <i className="web-015-progress-active" />
        <i />
        <i />
      </div>

      <WEB015SignupForm />

      <div className="web-015-divider">OR</div>
      <div className="web-015-login">
        Already registered?{" "}
        <Link href="/login">Log in to your workspace</Link>
      </div>
      <div className="web-015-secure">
        🔒 Your account flow should use secure authentication and verified
        privacy controls.
      </div>
    </section>
  );
}
