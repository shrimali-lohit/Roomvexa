import React from "react";
import Link from "next/link";

/**
 * Dark four-column footer for WEB-009 (/features).
 */
export function WEB009Footer() {
  return (
    <footer className="web-009-footer">
      <div className="web-009-wrap">
        <div className="web-009-footgrid">
          <div>
            <Link
              className="web-009-brand web-009-brand-footer"
              href="/website"
            >
              room<span>vexa</span>
            </Link>
            <p>One connected workspace for modern property operations.</p>
          </div>

          <div>
            <h4>Solutions</h4>
            <div className="web-009-footlinks">
              <Link href="/residential">Residential</Link>
              <Link href="/pg-hostel">PG &amp; Hostel</Link>
              <Link href="/student-accommodation">Student Accommodation</Link>
              <Link href="/vacation-rental">Vacation Rental</Link>
              <Link href="/commercial">Commercial</Link>
            </div>
          </div>

          <div>
            <h4>Platform</h4>
            <div className="web-009-footlinks">
              <Link href="/features">Features</Link>
              <Link href="/solutions#approach">Integrations</Link>
              <Link href="/roomvexa/pricing">Pricing</Link>
              <Link href="/website#resources">Resources</Link>
            </div>
          </div>

          <div>
            <h4>Company</h4>
            <div className="web-009-footlinks">
              <Link href="/about">About</Link>
              <Link href="/features#contact">Contact</Link>
              <Link href="/legal/privacy">Privacy</Link>
              <Link href="/legal/terms">Terms</Link>
            </div>
          </div>
        </div>

        <div className="web-009-copyright">
          <span>© 2026 Roomvexa. All rights reserved.</span>
          <span>Features Overview · WEB-009</span>
        </div>
      </div>
    </footer>
  );
}
