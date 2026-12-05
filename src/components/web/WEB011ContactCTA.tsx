import React from "react";

/**
 * Gradient contact banner for integration discussions (WEB-011).
 */
export function WEB011ContactCTA() {
  return (
    <section className="web-011-section">
      <div className="web-011-wrap">
        <div className="web-011-banner" id="contact">
          <div>
            <h2>Have a system you want Roomvexa to connect with?</h2>
            <p>
              Share the provider name and workflow. We’ll help assess the right
              integration path.
            </p>
          </div>
          <a
            className="web-011-btn"
            href="mailto:hello@roomvexa.com?subject=Roomvexa%20Integration%20Enquiry"
          >
            Discuss an integration →
          </a>
        </div>
      </div>
    </section>
  );
}
