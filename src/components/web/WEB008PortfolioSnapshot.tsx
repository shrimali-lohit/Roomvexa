import React from "react";

const OVERSIGHT_CHECKS = [
  "Compare occupancy across buildings",
  "Review vacant and leased units",
  "Monitor rent and lease status",
  "Track open maintenance work",
];

const PORTFOLIO_BARS = [
  { label: "Office portfolio", width: "92%" },
  { label: "Retail portfolio", width: "81%" },
  { label: "Mixed-use assets", width: "76%" },
  { label: "Business park", width: "88%" },
];

/**
 * Portfolio-level oversight & Property Performance Snapshot section for WEB-008.
 */
export function WEB008PortfolioSnapshot() {
  return (
    <section className="web-008-section">
      <div className="web-008-wrap web-008-split">
        <div>
          <div className="web-008-kicker">Portfolio-level oversight</div>
          <h2>See the operational picture across your assets.</h2>
          <p className="web-008-sub">
            Bring core property indicators together to help owners and teams
            understand where attention is needed.
          </p>
          <div className="web-008-checks">
            {OVERSIGHT_CHECKS.map((item) => (
              <div key={item} className="web-008-check">
                <span className="web-008-tick" aria-hidden="true">
                  ✓
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="web-008-leasecard">
          <div className="web-008-leasehead">
            <span>Property performance snapshot</span>
            <span className="web-008-pill">Sample view</span>
          </div>

          <div className="web-008-snapshot-bars">
            {PORTFOLIO_BARS.map((bar) => (
              <div key={bar.label} className="web-008-barrow">
                <span>{bar.label}</span>
                <div className="web-008-bar">
                  <i style={{ width: bar.width }} />
                </div>
                <span>{bar.width}</span>
              </div>
            ))}
          </div>

          <div className="web-008-disclaimer">
            Illustrative occupancy figures.
          </div>
        </div>
      </div>
    </section>
  );
}
