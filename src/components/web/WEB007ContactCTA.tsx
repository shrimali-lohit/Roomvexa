import React from "react";

/**
 * Contact CTA banner section (#contact) for WEB-007 (/vacation-rental).
 */
export function WEB007ContactCTA() {
  return (
    <section className="web-007-section web-007-soft">
      <div className="web-007-wrap">
        <div className="web-007-banner" id="contact">
          <div>
            <h2>Bring your vacation rental operations together.</h2>
            <p>
              See how Roomvexa can support your properties, stays and
              on-the-ground teams.
            </p>
          </div>
          <a
            className="web-007-btn web-007-banner-btn"
            href="mailto:hello@roomvexa.com?subject=Vacation%20Rental%20Demo"
          >
            Request a demo →
          </a>
        </div>
      </div>
    </section>
  );
}
