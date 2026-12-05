import React from "react";
import Link from "next/link";

/**
 * Four-column dark footer for WEB-005 (/pg-hostel).
 */
export function WEB005Footer() {
  return (
    <footer className="web-005-footer">
      <div className="web-005-wrap">
        <div className="web-005-foot">
          <div>
            <Link
              className="web-005-brand web-005-footer-brand"
              href="/website"
            >
              <span className="web-005-mark" aria-hidden="true">
                R
              </span>
              Roomvexa
            </Link>
            <p>Connected property management for modern property teams.</p>
          </div>

          <div>
            <h4>Solutions</h4>
            <Link href="/solutions">All Solutions</Link>
            <Link href="/residential">Residential</Link>
            <Link href="/solutions#student-accommodation">
              Student Accommodation
            </Link>
          </div>

          <div>
            <h4>Platform</h4>
            <Link href="/pg-hostel#features">Features</Link>
            <Link href="/pg-hostel#workflow">How It Works</Link>
            <Link href="/roomvexa/pricing">Pricing</Link>
          </div>

          <div>
            <h4>Company</h4>
            <Link href="/about">About Roomvexa</Link>
            <Link href="/pg-hostel#contact">Contact</Link>
            <Link href="/website#resources">Resources</Link>
          </div>
        </div>

        <div className="web-005-fine">
          © 2026 Roomvexa. All rights reserved. Sample dashboard data is
          illustrative; verify features and integrations before publication.
        </div>
      </div>
    </footer>
  );
}
