import React from "react";
import Link from "next/link";

/**
 * Dark four-column footer for WEB-008 (/commercial).
 */
export function WEB008Footer() {
  return (
    <footer className="web-008-footer">
      <div className="web-008-wrap">
        <div className="web-008-footgrid">
          <div>
            <Link
              className="web-008-brand web-008-brand-footer"
              href="/website"
            >
              room<span>vexa</span>
            </Link>
            <p>One connected workspace for modern property operations.</p>
          </div>

          <div>
            <h4>Solutions</h4>
            <div className="web-008-footlinks">
              <Link href="/residential">Residential</Link>
              <Link href="/pg-hostel">PG &amp; Hostel</Link>
              <Link href="/student-accommodation">Student Accommodation</Link>
              <Link href="/vacation-rental">Vacation Rental</Link>
              <Link href="/commercial">Commercial</Link>
            </div>
          </div>

          <div>
            <h4>Platform</h4>
            <div className="web-008-footlinks">
              <Link href="/solutions#solutions">Features</Link>
              <Link href="/solutions#approach">Integrations</Link>
              <Link href="/roomvexa/pricing">Pricing</Link>
              <Link href="/website#resources">Resources</Link>
            </div>
          </div>

          <div>
            <h4>Company</h4>
            <div className="web-008-footlinks">
              <Link href="/about">About</Link>
              <Link href="/commercial#contact">Contact</Link>
              <Link href="/legal/privacy">Privacy</Link>
              <Link href="/legal/terms">Terms</Link>
            </div>
          </div>
        </div>

        <div className="web-008-copyright">
          <span>© 2026 Roomvexa. All rights reserved.</span>
          <span>Commercial Property Solution · WEB-008</span>
        </div>
      </div>
    </footer>
  );
}
