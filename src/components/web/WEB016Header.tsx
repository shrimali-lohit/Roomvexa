import React from "react";
import Link from "next/link";

/**
 * Minimal top bar for WEB-016 Sign In (/sign-in).
 */
export function WEB016Header() {
  return (
    <header className="web-016-top">
      <div className="web-016-wrap web-016-topin">
        <Link className="web-016-brand" href="/website">
          room<span>vexa</span>
        </Link>
        <div className="web-016-topnote">
          New to Roomvexa?{" "}
          <Link href="/create-account">Create an account</Link>
        </div>
      </div>
    </header>
  );
}
