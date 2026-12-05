import React from "react";
import Link from "next/link";

/**
 * Future downloadable templates & checklists concept banner for WEB-012 (/resources).
 */
export function WEB012ResourceCTA() {
  return (
    <section className="web-012-section">
      <div className="web-012-wrap">
        <div className="web-012-resourceband">
          <div>
            <h2>Looking for practical tools?</h2>
            <p>
              Plan a future resource library with downloadable checklists,
              onboarding guides and property operations templates.
            </p>
          </div>
          <Link
            className="web-012-btn web-012-btn-primary"
            href="/resources#newsletter"
          >
            Get resource updates ↗
          </Link>
        </div>
      </div>
    </section>
  );
}
