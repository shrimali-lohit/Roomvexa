import React from "react";

/**
 * Centered hero banner introducing Roomvexa pricing and configuration model (WEB-010).
 */
export function WEB010Hero() {
  return (
    <section className="web-010-hero">
      <div className="web-010-wrap">
        <div className="web-010-hero-inner">
          <span className="web-010-eyebrow">✦ Roomvexa plans</span>
          <h1>
            Choose a plan that grows with <em>your portfolio.</em>
          </h1>
          <p className="web-010-lead">
            Start with the property workflows you need today. Add capabilities
            and expand your operation as your portfolio and team grow.
          </p>
          <div className="web-010-note">
            Pricing is tailored to property type, portfolio size, users and
            selected modules.
          </div>
        </div>
      </div>
    </section>
  );
}
