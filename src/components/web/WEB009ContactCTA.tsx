import React from "react";

/**
 * Contact CTA banner section (#contact) for WEB-009 (/features).
 */
export function WEB009ContactCTA() {
  return (
    <section className="web-009-section">
      <div className="web-009-wrap">
        <div className="web-009-banner" id="contact">
          <div>
            <h2>See how Roomvexa fits your property operation.</h2>
            <p>
              Explore the workflows and modules relevant to the properties you
              manage.
            </p>
          </div>
          <a
            className="web-009-btn web-009-banner-btn"
            href="mailto:hello@roomvexa.com?subject=Roomvexa%20Platform%20Demo"
          >
            Request a demo →
          </a>
        </div>
      </div>
    </section>
  );
}
