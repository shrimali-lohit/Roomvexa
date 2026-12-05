import React from "react";
import Link from "next/link";

/**
 * Clean light footer for WEB-013 (/contact) with verified public routes.
 */
export function WEB013Footer() {
  return (
    <footer className="web-013-footer">
      <div className="web-013-wrap web-013-foot">
        <div>
          <Link href="/website">
            <strong className="web-013-brand">
              room<span>vexa</span>
            </strong>
          </Link>
          <div>One platform. Better property operations.</div>
        </div>

        <div className="web-013-footlinks">
          <Link href="/solutions">Solutions</Link>
          <Link href="/features">Features</Link>
          <Link href="/integrations">Integrations</Link>
          <Link href="/plans">Pricing</Link>
          <Link href="/resources">Resources</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/legal/privacy">Privacy</Link>
          <Link href="/legal/terms">Terms</Link>
        </div>

        <div>© 2026 Roomvexa. All rights reserved.</div>
      </div>
    </footer>
  );
}
