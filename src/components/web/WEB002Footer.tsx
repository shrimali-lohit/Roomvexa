import React from "react";
import Link from "next/link";

/**
 * Dark footer for WEB-002 (/about).
 */
export function WEB002Footer() {
  return (
    <footer className="web-002-footer">
      <div className="web-002-wrap">
        <div className="web-002-foot">
          <div>
            <Link
              className="web-002-brand web-002-footer-brand"
              href="/website"
            >
              <span className="web-002-mark" aria-hidden="true">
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
            <h4>Company</h4>
            <a href="#story">About Roomvexa</a>
            <a href="#values">Our Approach</a>
            <a href="#journey">Product Journey</a>
          </div>

          <div>
            <h4>Solutions</h4>
            <Link href="/website#solutions">Residential</Link>
            <Link href="/website#solutions">PG / Hostel</Link>
            <Link href="/website#solutions">Vacation Rental</Link>
          </div>

          <div>
            <h4>Explore</h4>
            <Link href="/website#features">Features</Link>
            <Link href="/roomvexa/pricing">Pricing</Link>
            <a href="#contact">Contact</a>
          </div>
        </div>

        <div className="web-002-fine">
          © 2026 Roomvexa. All rights reserved. Verify company details and
          product claims before publication.
        </div>
      </div>
    </footer>
  );
}
