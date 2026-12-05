import React from "react";

const SNAPSHOT_STATS = [
  { label: "Occupancy", value: "85.8%" },
  { label: "Available beds", value: "68" },
  { label: "Open requests", value: "14" },
];

const SNAPSHOT_BARS = [
  { label: "Applications in review", width: "65%", count: "24" },
  { label: "Fees due this month", width: "42%", count: "42" },
  { label: "Service requests open", width: "28%", count: "14" },
];

const PORTFOLIO_BENEFITS = [
  "Support multiple residences and buildings",
  "Give teams role-appropriate access to information",
  "Reduce repeated manual status updates",
  "Use reports to guide operational decisions",
];

/**
 * Operations Snapshot and Portfolio Benefits section (#benefits) for WEB-006.
 */
export function WEB006PortfolioBenefits() {
  return (
    <section className="web-006-section web-006-soft" id="benefits">
      <div className="web-006-wrap web-006-split">
        <div className="web-006-mock">
          <div className="web-006-mocktop">
            <span>Operations snapshot</span>
            <span className="web-006-pill">Across residences</span>
          </div>

          <div className="web-006-stats">
            {SNAPSHOT_STATS.map((stat) => (
              <div key={stat.label} className="web-006-stat">
                <small>{stat.label}</small>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>

          <div className="web-006-snapshot-bars">
            {SNAPSHOT_BARS.map((bar) => (
              <div key={bar.label} className="web-006-barrow">
                <span>{bar.label}</span>
                <div className="web-006-bar">
                  <i style={{ width: bar.width }} />
                </div>
                <span>{bar.count}</span>
              </div>
            ))}
          </div>

          <div className="web-006-disclaimer">
            Illustrative metrics, not customer results.
          </div>
        </div>

        <div>
          <div className="web-006-kicker">Built for growing operations</div>
          <h2>One workspace for every residence team.</h2>
          <p className="web-006-sub">
            Bring property-level details and portfolio-level visibility together
            as your student accommodation operation grows.
          </p>
          <div className="web-006-checklist">
            {PORTFOLIO_BENEFITS.map((item) => (
              <div key={item} className="web-006-check">
                <span className="web-006-tick" aria-hidden="true">
                  ✓
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
