import React from "react";

const OCCUPANCY_GROUPS = [
  { label: "Residential", width: "86%" },
  { label: "Student housing", width: "82%" },
  { label: "Vacation rentals", width: "78%" },
  { label: "Commercial", width: "91%" },
];

const INSIGHTS_BENEFITS = [
  "Review portfolio and property KPIs",
  "Track occupancy and vacancy trends",
  "Monitor collections and outstanding amounts",
  "Review maintenance workload and status",
];

/**
 * Reports & Insights portfolio snapshot section for WEB-009 (/features).
 */
export function WEB009ReportsSnapshot() {
  return (
    <section className="web-009-section web-009-soft">
      <div className="web-009-wrap web-009-split">
        <div className="web-009-mock">
          <div className="web-009-mockhead">
            <span>Portfolio insights</span>
            <span className="web-009-pill">Illustrative view</span>
          </div>

          <div className="web-009-insights-body">
            <div className="web-009-insights-title">
              Occupancy by property group
            </div>
            {OCCUPANCY_GROUPS.map((group) => (
              <div key={group.label} className="web-009-barrow">
                <span>{group.label}</span>
                <div className="web-009-bar">
                  <i style={{ width: group.width }} />
                </div>
                <span>{group.width}</span>
              </div>
            ))}
          </div>

          <div className="web-009-disclaimer">
            Sample values only; not actual customer data.
          </div>
        </div>

        <div>
          <div className="web-009-kicker">Reports &amp; insights</div>
          <h2>Turn everyday activity into portfolio visibility.</h2>
          <p className="web-009-sub">
            Give owners and operators a clearer view of occupancy, payment
            status, maintenance activity and property-level performance.
          </p>
          <div className="web-009-checks">
            {INSIGHTS_BENEFITS.map((item) => (
              <div key={item} className="web-009-check">
                <span className="web-009-tick" aria-hidden="true">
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
