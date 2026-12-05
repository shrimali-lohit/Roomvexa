import React from "react";

/**
 * Contact CTA banner section for WEB-003 (/solutions).
 */
export function WEB003ContactCTA() {
  return (
    <section className="web-003-section" id="contact">
      <div className="web-003-wrap">
        <div className="web-003-cta">
          <div>
            <h2>Not sure which solution is right?</h2>
            <p>
              Tell us about your property portfolio and we&apos;ll help you
              explore the right starting point.
            </p>
          </div>
          <a
            className="web-003-btn web-003-cta-btn"
            href="mailto:hello@roomvexa.com?subject=Roomvexa%20Solutions%20Enquiry"
          >
            Talk to Roomvexa →
          </a>
        </div>
      </div>
    </section>
  );
}
