import React from "react";
import Link from "next/link";

/**
 * Four-column dark footer for WEB-004 (/residential).
 */
export function WEB004Footer() {
  return (
    <footer className="web-004-footer">
      <div className="web-004-wrap">
        <div className="web-004-foot">
          <div>
            <Link
              className="web-004-brand web-004-footer-brand"
              href="/website"
            >
              <span className="web-004-mark" aria-hidden="true">
                R
              </span>
              Roomvexa
            </Link>
            <p>Connected property management for modern property teams.</p>
          </div>

          <div>
            <h4>Solutions</h4>
            <Link href="/solutions">All Solutions</Link>
            <Link href="/solutions#pg-hostel">PG / Hostel</Link>
            <Link href="/solutions#student-accommodation">
              Student Accommodation
            </Link>
          </div>

          <div>
            <h4>Platform</h4>
            <Link href="/residential#features">Features</Link>
            <Link href="/residential#workflow">How It Works</Link>
            <Link href="/roomvexa/pricing">Pricing</Link>
          </div>

          <div>
            <h4>Company</h4>
            <Link href="/about">About Roomvexa</Link>
            <Link href="/residential#contact">Contact</Link>
            <Link href="/website#resources">Resources</Link>
          </div>
        </div>

        <div className="web-004-fine">
          © 2026 Roomvexa. All rights reserved. Dashboard values are
          illustrative; verify feature availability and product claims before
          publication.
        </div>
      </div>
    </footer>
  );
}
