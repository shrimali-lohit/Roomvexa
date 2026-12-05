import React from "react";

/**
 * Contact CTA banner section for WEB-005 (/pg-hostel).
 */
export function WEB005ContactCTA() {
  return (
    <section className="web-005-section" id="contact">
      <div className="web-005-wrap">
        <div className="web-005-cta">
          <div>
            <h2>Make hostel operations easier to manage.</h2>
            <p>
              Explore how Roomvexa can support your rooms, residents and daily
              workflows.
            </p>
          </div>
          <a
            className="web-005-btn web-005-cta-btn"
            href="mailto:hello@roomvexa.com?subject=PG%20Hostel%20Demo%20Request"
          >
            Book a PG / Hostel Demo →
          </a>
        </div>
      </div>
    </section>
  );
}
