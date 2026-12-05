import React from "react";
import Link from "next/link";

/**
 * Dark footer for WEB-001 public website.
 */
export function WEB001Footer() {
  return (
    <footer className="web-footer">
      <div className="web-container">
        <div className="web-footer-grid">
          <div>
            <Link className="web-brand" href="/website">
              <span className="web-brand-mark">R</span>Roomvexa
            </Link>
            <p>
              A connected property management platform for teams managing
              different kinds of properties.
            </p>
          </div>

          <div>
            <h4>Solutions</h4>
            <a href="#solutions">Residential</a>
            <a href="#solutions">PG / Hostel</a>
            <a href="#solutions">Student Accommodation</a>
            <a href="#solutions">Vacation Rental</a>
            <a href="#solutions">Commercial</a>
          </div>

          <div>
            <h4>Platform</h4>
            <a href="#features">Features</a>
            <Link href="/roomvexa/pricing">Pricing</Link>
            <a href="#integrations">Integrations</a>
            <a href="#about">About Roomvexa</a>
          </div>

          <div>
            <h4>Resources</h4>
            <a href="#resources">FAQs</a>
            <a href="#resources">Help Center</a>
            <a href="#demo">Contact</a>
            <Link href="/legal/privacy">Privacy &amp; Terms</Link>
          </div>
        </div>

        <div className="web-copyright">
          <span>© 2026 Roomvexa. All rights reserved.</span>
          <span>Designed for connected property operations.</span>
        </div>
      </div>
    </footer>
  );
}
