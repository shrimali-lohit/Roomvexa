import React from "react";

const DASHBOARD_STATS = [
  { value: "12", label: "Properties" },
  { value: "290", label: "Total units" },
  { value: "85%", label: "Occupancy" },
];

const BENEFITS = [
  "Centralised property records",
  "Clear operational workflows",
  "Portfolio visibility",
];

/**
 * Left story column with illustrative portfolio workspace preview card (WEB-015).
 */
export function WEB015StorySection() {
  return (
    <section className="web-015-story">
      <div className="web-015-eyebrow">Get started with Roomvexa</div>
      <h1>Bring your property operations into one place.</h1>
      <p>
        Create your workspace to explore a more organised way to manage
        properties, units, residents, payments and maintenance.
      </p>

      <div className="web-015-visual">
        <div className="web-015-dash">
          <div className="web-015-dashhead">
            <b>ROOMVEXA WORKSPACE</b>
            <span>PREVIEW</span>
          </div>
          <h3>Your portfolio at a glance</h3>
          <div className="web-015-stats">
            {DASHBOARD_STATS.map((stat) => (
              <div key={stat.label} className="web-015-stat">
                <b>{stat.value}</b>
                <small>{stat.label}</small>
              </div>
            ))}
          </div>
          <div className="web-015-minirow" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
      </div>

      <div className="web-015-benefits">
        {BENEFITS.map((benefit) => (
          <span key={benefit}>{benefit}</span>
        ))}
      </div>
    </section>
  );
}
