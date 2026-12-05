import React from "react";
import Link from "next/link";

/**
 * Dark four-column footer for WEB-006 (/student-accommodation).
 */
export function WEB006Footer() {
  return (
    <footer className="web-006-footer">
      <div className="web-006-wrap">
        <div className="web-006-footgrid">
          <div>
            <Link
              className="web-006-brand web-006-brand-footer"
              href="/website"
            >
              room<span>vexa</span>
            </Link>
            <p>One connected workspace for modern property operations.</p>
          </div>

          <div>
            <h4>Solutions</h4>
            <div className="web-006-footlinks">
              <Link href="/residential">Residential</Link>
              <Link href="/pg-hostel">PG &amp; Hostel</Link>
              <Link href="/student-accommodation">Student Accommodation</Link>
              <Link href="/solutions#vacation-rental">Vacation Rental</Link>
            </div>
          </div>

          <div>
            <h4>Platform</h4>
            <div className="web-006-footlinks">
              <Link href="/student-accommodation#capabilities">Features</Link>
              <Link href="/solutions#approach">Integrations</Link>
              <Link href="/roomvexa/pricing">Pricing</Link>
              <Link href="/website#resources">Resources</Link>
            </div>
          </div>

          <div>
            <h4>Company</h4>
            <div className="web-006-footlinks">
              <Link href="/about">About</Link>
              <Link href="/student-accommodation#contact">Contact</Link>
              <Link href="/legal/privacy">Privacy</Link>
              <Link href="/legal/terms">Terms</Link>
            </div>
          </div>
        </div>

        <div className="web-006-copyright">
          <span>© 2026 Roomvexa. All rights reserved.</span>
          <span>Student Accommodation Solution · WEB-006</span>
        </div>
      </div>
    </footer>
  );
}
