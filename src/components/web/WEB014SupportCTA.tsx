import React from "react";
import Link from "next/link";

/**
 * Contact CTA banner and draft-content disclaimer for WEB-014 (/help-centre).
 */
export function WEB014SupportCTA() {
  return (
    <section className="web-014-section web-014-section-support">
      <div className="web-014-wrap">
        <div className="web-014-support">
          <div>
            <div className="web-014-eyebrow web-014-eyebrow-support">
              Still need help?
            </div>
            <h2>Let&apos;s talk through your requirements.</h2>
            <p>
              Our team can help you explore the right property workflows for
              your business.
            </p>
          </div>

          <Link className="web-014-btn web-014-btn-primary" href="/contact">
            Contact Roomvexa ↗
          </Link>
        </div>

        <div className="web-014-disclaimer">
          FAQ answers are draft website copy. Verify product availability,
          pricing, security and support commitments before publication.
        </div>
      </div>
    </section>
  );
}
