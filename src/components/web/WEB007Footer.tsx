import React from "react";
import Link from "next/link";

/**
 * Dark four-column footer for WEB-007 (/vacation-rental).
 */
export function WEB007Footer() {
  return (
    <footer className="web-007-footer">
      <div className="web-007-wrap">
        <div className="web-007-footgrid">
          <div>
            <Link
              className="web-007-brand web-007-brand-footer"
              href="/website"
            >
              room<span>vexa</span>
            </Link>
            <p>One connected workspace for modern property operations.</p>
          </div>

          <div>
            <h4>Solutions</h4>
            <div className="web-007-footlinks">
              <Link href="/residential">Residential</Link>
              <Link href="/pg-hostel">PG &amp; Hostel</Link>
              <Link href="/student-accommodation">Student Accommodation</Link>
              <Link href="/vacation-rental">Vacation Rental</Link>
            </div>
          </div>

          <div>
            <h4>Platform</h4>
            <div className="web-007-footlinks">
              <Link href="/solutions#solutions">Features</Link>
              <Link href="/solutions#approach">Integrations</Link>
              <Link href="/roomvexa/pricing">Pricing</Link>
              <Link href="/website#resources">Resources</Link>
            </div>
          </div>

          <div>
            <h4>Company</h4>
            <div className="web-007-footlinks">
              <Link href="/about">About</Link>
              <Link href="/vacation-rental#contact">Contact</Link>
              <Link href="/legal/privacy">Privacy</Link>
              <Link href="/legal/terms">Terms</Link>
            </div>
          </div>
        </div>

        <div className="web-007-copyright">
          <span>© 2026 Roomvexa. All rights reserved.</span>
          <span>Vacation Rental Solution · WEB-007</span>
        </div>
      </div>
    </footer>
  );
}
