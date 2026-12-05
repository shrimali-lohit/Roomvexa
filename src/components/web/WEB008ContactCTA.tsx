import React from "react";

/**
 * Contact CTA banner section (#contact) for WEB-008 (/commercial).
 */
export function WEB008ContactCTA() {
  return (
    <section className="web-008-section web-008-soft">
      <div className="web-008-wrap">
        <div className="web-008-banner" id="contact">
          <div>
            <h2>Bring your commercial properties into one workspace.</h2>
            <p>
              Explore a connected way to manage buildings, tenants, leases and
              operations.
            </p>
          </div>
          <a
            className="web-008-btn web-008-banner-btn"
            href="mailto:hello@roomvexa.com?subject=Commercial%20Property%20Demo"
          >
            Request a demo →
          </a>
        </div>
      </div>
    </section>
  );
}
