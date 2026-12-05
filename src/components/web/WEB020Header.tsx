import React from "react";
import Link from "next/link";

/**
 * Minimal top bar for WEB-020 Workspace Ready (/workspace-ready).
 */
export function WEB020Header() {
  return (
    <header className="web-020-top">
      <div className="web-020-wrap web-020-topin">
        <Link className="web-020-brand" href="/website">
          room<span>vexa</span>
        </Link>
        <div className="web-020-topmeta">Workspace onboarding</div>
      </div>
    </header>
  );
}
