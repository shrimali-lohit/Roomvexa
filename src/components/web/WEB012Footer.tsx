import React from "react";
import Link from "next/link";

/**
 * Clean light footer matching the WEB-012 prototype with verified destinations.
 */
export function WEB012Footer() {
  return (
    <footer className="web-012-footer">
      <div className="web-012-wrap web-012-foot">
        <div>
          <Link href="/website">
            <strong className="web-012-brand">
              room<span>vexa</span>
            </strong>
          </Link>
          <div style={{ marginTop: "8px" }}>
            One platform. Better property operations.
          </div>
        </div>

        <div className="web-012-footlinks">
          <Link href="/solutions">Solutions</Link>
          <Link href="/features">Features</Link>
          <Link href="/integrations">Integrations</Link>
          <Link href="/plans">Pricing</Link>
          <Link href="/resources">Resources</Link>
          <Link href="/features#contact">Contact</Link>
          <Link href="/legal/privacy">Privacy</Link>
          <Link href="/legal/terms">Terms</Link>
        </div>

        <div>© 2026 Roomvexa. All rights reserved.</div>
      </div>
    </footer>
  );
}
