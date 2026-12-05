import React from "react";
import Link from "next/link";

/**
 * Dark four-column footer for WEB-010 (/plans).
 */
export function WEB010Footer() {
  return (
    <footer className="web-010-footer">
      <div className="web-010-wrap">
        <div className="web-010-footgrid">
          <div>
            <Link
              className="web-010-brand web-010-brand-footer"
              href="/website"
            >
              room<span>vexa</span>
            </Link>
            <p>One connected workspace for modern property operations.</p>
          </div>

          <div>
            <h4>Solutions</h4>
            <div className="web-010-footlinks">
              <Link href="/residential">Residential</Link>
              <Link href="/pg-hostel">PG &amp; Hostel</Link>
              <Link href="/student-accommodation">Student Accommodation</Link>
              <Link href="/vacation-rental">Vacation Rental</Link>
              <Link href="/commercial">Commercial</Link>
            </div>
          </div>

          <div>
            <h4>Platform</h4>
            <div className="web-010-footlinks">
              <Link href="/features">Features</Link>
              <Link href="/solutions#approach">Integrations</Link>
              <Link href="/plans">Pricing</Link>
              <Link href="/website#resources">Resources</Link>
            </div>
          </div>

          <div>
            <h4>Company</h4>
            <div className="web-010-footlinks">
              <Link href="/about">About</Link>
              <Link href="/plans#contact">Contact</Link>
              <Link href="/legal/privacy">Privacy</Link>
              <Link href="/legal/terms">Terms</Link>
            </div>
          </div>
        </div>

        <div className="web-010-copyright">
          <span>© 2026 Roomvexa. All rights reserved.</span>
          <span>Pricing &amp; Plans · WEB-010</span>
        </div>
      </div>
    </footer>
  );
}
