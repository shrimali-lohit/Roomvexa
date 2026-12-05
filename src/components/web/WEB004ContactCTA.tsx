import React from "react";

/**
 * Contact CTA banner section for WEB-004 (/residential).
 */
export function WEB004ContactCTA() {
  return (
    <section className="web-004-section web-004-alt" id="contact">
      <div className="web-004-wrap">
        <div className="web-004-cta">
          <div>
            <h2>Ready to simplify residential operations?</h2>
            <p>
              See how Roomvexa can support your properties, units, tenants and
              teams.
            </p>
          </div>
          <a
            className="web-004-btn web-004-cta-btn"
            href="mailto:hello@roomvexa.com?subject=Residential%20Demo%20Request"
          >
            Book a Residential Demo →
          </a>
        </div>
      </div>
    </section>
  );
}
