import React from "react";

const VISIBILITY_BENEFITS = [
  "View property and unit-level information",
  "Understand occupancy and vacancy status",
  "Follow tenant, lease and payment activity",
  "Keep maintenance tasks visible to the team",
];

const SNAPSHOT_STATS = [
  { label: "Total properties", value: "12" },
  { label: "Total units", value: "290" },
  { label: "Occupied units", value: "248" },
  { label: "Vacant units", value: "42" },
];

/**
 * Portfolio Visibility & illustrative Property Snapshot section for WEB-004 (/residential).
 */
export function WEB004PortfolioVisibility() {
  return (
    <section className="web-004-section">
      <div className="web-004-wrap web-004-split">
        <div>
          <span className="web-004-tag">PORTFOLIO VISIBILITY</span>
          <h2>
            Know what&apos;s happening across{" "}
            <span className="web-004-grad">every property.</span>
          </h2>
          <p>
            Give owners and property managers a clearer view of portfolio
            activity without losing the detail needed to manage individual
            buildings and units.
          </p>
          <div className="web-004-benefits">
            {VISIBILITY_BENEFITS.map((item) => (
              <div key={item} className="web-004-benefit">
                <span className="web-004-tick" aria-hidden="true">
                  ✓
                </span>
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="web-004-visual">
          <div className="web-004-property">
            <h3>Property snapshot</h3>
            <div className="web-004-unitgrid">
              {SNAPSHOT_STATS.map((stat) => (
                <div key={stat.label} className="web-004-unit">
                  {stat.label}
                  <b>{stat.value}</b>
                </div>
              ))}
            </div>
            <p className="web-004-disclaimer">
              Illustrative figures for design preview only.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
