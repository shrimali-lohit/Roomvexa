import React from "react";

const RENT_STATS = [
  { label: "Expected", value: "₹21L" },
  { label: "Collected", value: "₹18.6L" },
  { label: "Pending", value: "₹2.4L" },
];

const COLLECTION_CHECKS = [
  "Review rent due and received",
  "Identify overdue or partially paid accounts",
  "View collection status by building or tenant",
  "Keep payment history accessible",
];

/**
 * Financial visibility & monthly rent tracking section (#capabilities) for WEB-008.
 */
export function WEB008RentCollection() {
  return (
    <section className="web-008-section" id="capabilities">
      <div className="web-008-wrap web-008-split">
        <div className="web-008-leasecard">
          <div className="web-008-leasehead">
            <span>Monthly rent tracking</span>
            <span className="web-008-pill">Illustrative</span>
          </div>

          <div className="web-008-stats web-008-stats-spaced">
            {RENT_STATS.map((stat) => (
              <div key={stat.label} className="web-008-stat">
                <small>{stat.label}</small>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>

          <div className="web-008-bars-wrap">
            <div className="web-008-barrow">
              <span>Collected</span>
              <div className="web-008-bar">
                <i style={{ width: "88.5%" }} />
              </div>
              <span>88.5%</span>
            </div>
            <div className="web-008-barrow">
              <span>Pending</span>
              <div className="web-008-bar web-008-bar-pending">
                <i style={{ width: "11.5%" }} />
              </div>
              <span>11.5%</span>
            </div>
          </div>

          <div className="web-008-disclaimer">
            Illustrative values; not actual collection results.
          </div>
        </div>

        <div>
          <div className="web-008-kicker">Financial visibility</div>
          <h2>Understand rent collection at property level.</h2>
          <p className="web-008-sub">
            Bring scheduled rent and payment status into a consistent view.
            Identify outstanding balances and follow up with the right tenant or
            property team.
          </p>
          <div className="web-008-checks">
            {COLLECTION_CHECKS.map((item) => (
              <div key={item} className="web-008-check">
                <span className="web-008-tick" aria-hidden="true">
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
