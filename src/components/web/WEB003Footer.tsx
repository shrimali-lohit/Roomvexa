import React from "react";
import Link from "next/link";

/**
 * Four-column dark footer for WEB-003 (/solutions).
 */
export function WEB003Footer() {
  return (
    <footer className="web-003-footer">
      <div className="web-003-wrap">
        <div className="web-003-foot">
          <div>
            <Link
              className="web-003-brand web-003-footer-brand"
              href="/website"
            >
              <span className="web-003-mark" aria-hidden="true">
                R
              </span>
              Roomvexa
            </Link>
            <p>
              A connected property management platform for teams managing
              different kinds of properties.
            </p>
          </div>

          <div>
            <h4>Solutions</h4>
            <Link href="/solutions#residential">Residential</Link>
            <Link href="/solutions#pg-hostel">PG / Hostel</Link>
            <Link href="/solutions#student-accommodation">
              Student Accommodation
            </Link>
          </div>

          <div>
            <h4>More Solutions</h4>
            <Link href="/solutions#vacation-rental">Vacation Rental</Link>
            <Link href="/solutions#commercial">Commercial</Link>
            <Link href="/solutions#approach">Platform</Link>
          </div>

          <div>
            <h4>Company</h4>
            <Link href="/about">About</Link>
            <Link href="/solutions#contact">Contact</Link>
            <Link href="/roomvexa/pricing">Pricing</Link>
          </div>
        </div>

        <div className="web-003-fine">
          © 2026 Roomvexa. All rights reserved. Capabilities and integrations
          should be verified against the released product before publication.
        </div>
      </div>
    </footer>
  );
}
