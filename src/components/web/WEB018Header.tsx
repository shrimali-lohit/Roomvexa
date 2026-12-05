import React from "react";
import Link from "next/link";

/**
 * Minimal top bar for WEB-018 Email Verification (/verify-email).
 */
export function WEB018Header() {
  return (
    <header className="web-018-top">
      <div className="web-018-wrap web-018-topin">
        <Link className="web-018-brand" href="/website">
          room<span>vexa</span>
        </Link>
        <div className="web-018-topnote">
          Need help? <Link href="/contact">Contact support</Link>
        </div>
      </div>
    </header>
  );
}
