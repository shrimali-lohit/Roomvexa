import React from "react";
import Link from "next/link";

/**
 * Centered hero banner for WEB-003 (/solutions).
 */
export function WEB003Hero() {
  return (
    <section className="web-003-hero">
      <div className="web-003-wrap">
        <span className="web-003-tag">ROOMVEXA SOLUTIONS</span>
        <h1>
          One Platform for{" "}
          <span className="web-003-grad">Every Property</span> Business
        </h1>
        <p>
          From long-term residential management to short stays and commercial
          portfolios, Roomvexa brings the workflows, people and information your
          property business relies on into one connected workspace.
        </p>
        <div className="web-003-buttons">
          <Link
            className="web-003-btn web-003-primary"
            href="/solutions#solutions"
          >
            Explore Solutions ↓
          </Link>
          <Link
            className="web-003-btn web-003-secondary"
            href="/solutions#contact"
          >
            Talk to Our Team
          </Link>
        </div>
      </div>
    </section>
  );
}
