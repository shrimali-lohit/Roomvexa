import React from "react";
import Link from "next/link";

const PORTFOLIO_STATS = [
  { label: "Buildings", value: "08" },
  { label: "Leased units", value: "126" },
  { label: "Vacant units", value: "14" },
];

const FLOOR_UNITS = [
  { code: "301", vacant: false },
  { code: "302", vacant: false },
  { code: "303", vacant: true },
  { code: "304", vacant: false },
  { code: "305", vacant: false },
  { code: "306", vacant: true },
  { code: "307", vacant: false },
  { code: "308", vacant: false },
];

/**
 * Hero section with commercial portfolio dashboard and unit grid preview for WEB-008.
 */
export function WEB008Hero() {
  return (
    <section className="web-008-hero">
      <div className="web-008-wrap web-008-hero-grid">
        <div>
          <span className="web-008-eyebrow">
            🏢 Commercial property management
          </span>
          <h1>
            Manage your commercial portfolio with <em>clarity.</em>
          </h1>
          <p className="web-008-lead">
            Bring buildings, units, tenants, leases, rent tracking, maintenance
            and portfolio reporting into one organised workspace.
          </p>
          <div className="web-008-hero-buttons">
            <Link
              className="web-008-btn web-008-btn-primary"
              href="/commercial#contact"
            >
              Book a personalised demo →
            </Link>
            <Link
              className="web-008-btn web-008-btn-ghost"
              href="/commercial#capabilities"
            >
              Explore capabilities
            </Link>
          </div>
          <div className="web-008-micro">
            For owners, asset operators and teams managing offices, retail
            spaces and mixed-use properties.
          </div>
        </div>

        <div
          className="web-008-dash"
          aria-label="Illustrative commercial portfolio dashboard"
        >
          <div className="web-008-dashhead">
            <span>Commercial portfolio</span>
            <span className="web-008-pill">● Portfolio overview</span>
          </div>

          <div className="web-008-stats">
            {PORTFOLIO_STATS.map((stat) => (
              <div key={stat.label} className="web-008-stat">
                <small>{stat.label}</small>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>

          <div className="web-008-building">
            <div className="web-008-buildinghead">
              <span>Central Business Centre · Floor 3</span>
              <span className="web-008-unit-plan-label">Unit plan</span>
            </div>
            <div className="web-008-floor">
              {FLOOR_UNITS.map((unit) => (
                <div
                  key={unit.code}
                  className={`web-008-unit ${
                    unit.vacant ? "web-008-unit-vacant" : ""
                  }`}
                >
                  {unit.code}
                </div>
              ))}
            </div>
          </div>

          <div className="web-008-rentrow">
            <span>Rent collection this month</span>
            <b>₹18.6L / ₹21L</b>
          </div>

          <div className="web-008-disclaimer">
            Illustrative portfolio dashboard data.
          </div>
        </div>
      </div>
    </section>
  );
}
