import React from "react";
import Link from "next/link";

/**
 * Minimal top bar for WEB-017 Forgot & Reset Password flows.
 */
export function WEB017Header() {
  return (
    <header className="web-017-top">
      <div className="web-017-wrap web-017-topin">
        <Link className="web-017-brand" href="/website">
          room<span>vexa</span>
        </Link>
        <div className="web-017-topnote">
          Remember your password? <Link href="/login">Sign in</Link>
        </div>
      </div>
    </header>
  );
}
