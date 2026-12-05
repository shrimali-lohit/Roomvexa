import React from "react";
import Link from "next/link";

/**
 * Dark four-column footer for WEB-011 (/integrations).
 */
export function WEB011Footer() {
  return (
    <footer className="web-011-footer">
      <div className="web-011-wrap">
        <div className="web-011-footgrid">
          <div>
            <Link
              className="web-011-brand web-011-brand-footer"
              href="/website"
            >
              room<span>vexa</span>
            </Link>
            <p>One connected workspace for modern property operations.</p>
          </div>

          <div>
            <h4>Solutions</h4>
            <div className="web-011-footlinks">
              <Link href="/residential">Residential</Link>
              <Link href="/pg-hostel">PG &amp; Hostel</Link>
              <Link href="/student-accommodation">Student Accommodation</Link>
              <Link href="/vacation-rental">Vacation Rental</Link>
              <Link href="/commercial">Commercial</Link>
            </div>
          </div>

          <div>
            <h4>Platform</h4>
            <div className="web-011-footlinks">
              <Link href="/features">Features</Link>
              <Link href="/integrations">Integrations</Link>
              <Link href="/plans">Pricing</Link>
              <Link href="/website#resources">Resources</Link>
            </div>
          </div>

          <div>
            <h4>Company</h4>
            <div className="web-011-footlinks">
              <Link href="/about">About</Link>
              <Link href="/integrations#contact">Contact</Link>
              <Link href="/legal/privacy">Privacy</Link>
              <Link href="/legal/terms">Terms</Link>
            </div>
          </div>
        </div>

        <div className="web-011-copyright">
          <span>© 2026 Roomvexa. All rights reserved.</span>
          <span>Add-ons &amp; Integrations · WEB-011</span>
        </div>
      </div>
    </footer>
  );
}
