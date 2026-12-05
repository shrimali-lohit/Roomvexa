import React from "react";

/**
 * Custom pricing inquiry banner for WEB-010 (/plans).
 */
export function WEB010ContactCTA() {
  return (
    <section className="web-010-section">
      <div className="web-010-wrap">
        <div className="web-010-talk" id="contact">
          <div>
            <h3>Not sure which plan fits?</h3>
            <p>
              Tell us your property type, number of properties and the workflows
              you want to manage. We’ll help scope a suitable Roomvexa
              configuration.
            </p>
          </div>
          <a
            className="web-010-btn web-010-btn-primary"
            href="mailto:hello@roomvexa.com?subject=Roomvexa%20Pricing%20Enquiry"
          >
            Request custom pricing →
          </a>
        </div>
      </div>
    </section>
  );
}
