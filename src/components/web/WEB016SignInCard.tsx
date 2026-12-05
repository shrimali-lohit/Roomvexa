import React from "react";
import Link from "next/link";
import { WEB016SignInForm } from "./WEB016SignInForm";

/**
 * Right sign-in card container for WEB-016 (/sign-in).
 */
export function WEB016SignInCard() {
  return (
    <section className="web-016-card">
      <div className="web-016-eyebrow">Account access</div>
      <h2>Sign in to Roomvexa</h2>
      <p className="web-016-sub">
        Enter your registered email and password to continue.
      </p>

      <WEB016SignInForm />

      <div className="web-016-divider">OR</div>
      <div className="web-016-signup">
        Don&apos;t have an account?{" "}
        <Link href="/create-account">Create your workspace</Link>
      </div>
      <div className="web-016-secure">
        🔒 Secure authentication and account recovery will be enabled through
        the production backend.
      </div>
    </section>
  );
}
