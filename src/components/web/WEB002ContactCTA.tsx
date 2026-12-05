import React from "react";

/**
 * Contact CTA banner section for WEB-002 (/about).
 */
export function WEB002ContactCTA() {
  return (
    <section className="web-002-section" id="contact">
      <div className="web-002-wrap">
        <div className="web-002-cta">
          <div>
            <h2>Let&apos;s make property operations simpler.</h2>
            <p>
              Talk with the Roomvexa team about your property business and
              workflows.
            </p>
          </div>
          <a
            className="web-002-btn web-002-cta-btn"
            href="mailto:hello@roomvexa.com?subject=Roomvexa%20Enquiry"
          >
            Contact Roomvexa →
          </a>
        </div>
      </div>
    </section>
  );
}
