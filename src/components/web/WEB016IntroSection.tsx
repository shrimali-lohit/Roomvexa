import React from "react";

const PREVIEW_ROWS = [
  { label: "Property portfolio", tag: "Overview" },
  { label: "Residents & tenants", tag: "Records" },
  { label: "Payments & collections", tag: "Activity" },
];

const BENEFITS = [
  "One connected workspace",
  "Role-based access design",
  "Portfolio visibility",
];

/**
 * Left intro column with static workspace preview illustration for WEB-016 (/sign-in).
 */
export function WEB016IntroSection() {
  return (
    <section className="web-016-intro">
      <div className="web-016-eyebrow">Welcome back</div>
      <h1>Your property operations, all in one place.</h1>
      <p>
        Sign in to access your Roomvexa workspace and continue managing your
        properties, residents, payments and daily operations.
      </p>

      <div className="web-016-art">
        <div className="web-016-panel">
          <div className="web-016-paneltop">
            <b>ROOMVEXA WORKSPACE</b>
            <span>WORKSPACE PREVIEW</span>
          </div>
          <h3>Good to see you again.</h3>
          <div className="web-016-rows">
            {PREVIEW_ROWS.map((row) => (
              <div key={row.label} className="web-016-r">
                <i className="web-016-dot" aria-hidden="true" />
                {row.label} <span>{row.tag}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="web-016-benefits">
        {BENEFITS.map((benefit) => (
          <span key={benefit}>{benefit}</span>
        ))}
      </div>
    </section>
  );
}
