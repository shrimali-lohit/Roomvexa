import React from "react";

const VISIBILITY_CHECKS = [
  "Review occupancy and booking trends",
  "Track reservation and stay activity",
  "Review revenue summaries and property-level results",
  "Compare performance across properties",
];

const SNAPSHOT_METRICS = [
  { label: "Gross booking value", value: "₹8.4L" },
  { label: "Booked nights", value: "286" },
  { label: "Occupancy", value: "78%" },
];

const PROPERTY_BOOKING_VALUES = [
  {
    name: "Coastal Escape",
    value: "₹2.8L",
    width: "82%",
    color: "#1D4ED8",
  },
  {
    name: "Villa Palm Retreat",
    value: "₹2.1L",
    width: "63%",
    color: "#3B82F6",
  },
  {
    name: "Garden Suite",
    value: "₹1.6L",
    width: "48%",
    color: "#93C5FD",
  },
];

/**
 * Portfolio visibility and illustrative Monthly Portfolio Snapshot section for WEB-007.
 */
export function WEB007PortfolioSnapshot() {
  return (
    <section className="web-007-section">
      <div className="web-007-wrap web-007-split">
        <div>
          <div className="web-007-kicker">Portfolio visibility</div>
          <h2>Make decisions with a clearer picture of performance.</h2>
          <p className="web-007-sub">
            Bring operational and financial summaries together to understand how
            your rental portfolio is performing over time.
          </p>
          <div className="web-007-checks">
            {VISIBILITY_CHECKS.map((item) => (
              <div key={item} className="web-007-check">
                <span className="web-007-tick" aria-hidden="true">
                  ✓
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="web-007-calendar">
          <div className="web-007-calhead">
            <span>Monthly portfolio snapshot</span>
            <span className="web-007-live">Example data</span>
          </div>

          <div className="web-007-booking-row web-007-booking-row-spaced">
            {SNAPSHOT_METRICS.map((metric) => (
              <div key={metric.label} className="web-007-metric">
                <small>{metric.label}</small>
                <strong>{metric.value}</strong>
              </div>
            ))}
          </div>

          <div className="web-007-snapshot-bars">
            <div className="web-007-snapshot-label">
              Booking value by property
            </div>
            {PROPERTY_BOOKING_VALUES.map((item) => (
              <div key={item.name}>
                <div className="web-007-booking-list">
                  <span>{item.name}</span>
                  <b>{item.value}</b>
                </div>
                <div className="web-007-bar-track">
                  <div
                    className="web-007-bar-fill"
                    style={{ width: item.width, background: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="web-007-disclaimer">
            Illustrative figures only; not actual customer performance.
          </div>
        </div>
      </div>
    </section>
  );
}
