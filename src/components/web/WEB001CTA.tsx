import React from "react";
import Link from "next/link";

/**
 * Mid-page gradient CTA banner for WEB-001.
 */
export function WEB001CTA() {
  return (
    <section className="web-section web-section-alt" id="pricing">
      <div className="web-container">
        <div className="web-cta-band">
          <div>
            <h2>Ready to bring your properties together?</h2>
            <p>
              Discover a simpler way to manage your property operations with
              Roomvexa.
            </p>
          </div>
          <Link className="web-btn" href="/signup">
            Get Started Free →
          </Link>
        </div>
      </div>
    </section>
  );
}
