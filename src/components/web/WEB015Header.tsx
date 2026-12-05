import React from "react";
import Link from "next/link";

/**
 * Minimal top bar for WEB-015 Create Account (/create-account).
 */
export function WEB015Header() {
  return (
    <header className="web-015-top">
      <div className="web-015-wrap web-015-topin">
        <Link className="web-015-brand" href="/website">
          room<span>vexa</span>
        </Link>
        <div className="web-015-topright">
          Already have an account? <Link href="/login">Log in</Link>
        </div>
      </div>
    </header>
  );
}
