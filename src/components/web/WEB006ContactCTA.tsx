import React from "react";

/**
 * Contact CTA banner section (#contact) for WEB-006 (/student-accommodation).
 */
export function WEB006ContactCTA() {
  return (
    <section className="web-006-section">
      <div className="web-006-wrap">
        <div className="web-006-banner" id="contact">
          <div>
            <h2>Ready to bring student housing into one view?</h2>
            <p>
              See how Roomvexa can fit your residence operations and workflows.
            </p>
          </div>
          <a
            className="web-006-btn web-006-banner-btn"
            href="mailto:hello@roomvexa.com?subject=Student%20Accommodation%20Demo"
          >
            Request a demo →
          </a>
        </div>
      </div>
    </section>
  );
}
