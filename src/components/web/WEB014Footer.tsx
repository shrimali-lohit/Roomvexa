import React from "react";
import Link from "next/link";

/**
 * Clean light footer for WEB-014 (/help-centre) matching approved website destinations.
 */
export function WEB014Footer() {
  return (
    <footer className="web-014-footer">
      <div className="web-014-wrap web-014-foot">
        <div>
          <Link href="/website">
            <strong className="web-014-brand">
              room<span>vexa</span>
            </strong>
          </Link>
          <div>One platform. Better property operations.</div>
        </div>

        <div className="web-014-footlinks">
          <Link href="/solutions">Solutions</Link>
          <Link href="/features">Features</Link>
          <Link href="/integrations">Integrations</Link>
          <Link href="/plans">Pricing</Link>
          <Link href="/resources">Resources</Link>
          <Link href="/help-centre">Help Centre</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/legal/privacy">Privacy</Link>
          <Link href="/legal/terms">Terms</Link>
        </div>

        <div>© 2026 Roomvexa. All rights reserved.</div>
      </div>
    </footer>
  );
}
