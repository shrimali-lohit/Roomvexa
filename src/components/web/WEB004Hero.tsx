import React from "react";
import Link from "next/link";

const SIDEBAR_ITEMS = [
  { label: "▦ Dashboard", active: true },
  { label: "⌂ Properties", active: false },
  { label: "▤ Units", active: false },
  { label: "♙ Tenants", active: false },
  { label: "₹ Payments", active: false },
  { label: "⚙ Maintenance", active: false },
  { label: "▥ Reports", active: false },
];

const KPIS = [
  { label: "Properties", value: "12", note: "Active" },
  { label: "Total Units", value: "290", note: "Across portfolio" },
  { label: "Occupied", value: "248", note: "85.5%" },
];

const RECENT_ACTIVITY = [
  { name: "Lakeview Apartments", units: "48 units", status: "Active" },
  { name: "Green Park Homes", units: "36 units", status: "Active" },
  { name: "Riverside Residency", units: "24 units", status: "Active" },
];

/**
 * Hero section with illustrative residential dashboard preview for WEB-004 (/residential).
 */
export function WEB004Hero() {
  return (
    <section className="web-004-hero">
      <div className="web-004-wrap web-004-hero-grid">
        <div>
          <span className="web-004-tag">RESIDENTIAL PROPERTY MANAGEMENT</span>
          <h1>
            Bring Your Residential Portfolio Into{" "}
            <span className="web-004-grad">One Clear View.</span>
          </h1>
          <p>
            Manage properties, units, leases, tenants, payments and maintenance
            through a connected workspace built to simplify residential
            operations.
          </p>
          <div className="web-004-actions">
            <Link
              className="web-004-btn web-004-primary"
              href="/residential#contact"
            >
              Book a Demo →
            </Link>
            <Link
              className="web-004-btn web-004-secondary"
              href="/residential#features"
            >
              Explore Features
            </Link>
          </div>
          <div className="web-004-checks">
            <span>
              <b>✓</b> Portfolio visibility
            </span>
            <span>
              <b>✓</b> Connected workflows
            </span>
            <span>
              <b>✓</b> Role-aware access
            </span>
          </div>
        </div>

        <div className="web-004-mock" aria-label="Illustrative dashboard preview">
          <div className="web-004-app">
            <aside className="web-004-side" aria-hidden="true">
              <b>◈ Roomvexa</b>
              {SIDEBAR_ITEMS.map((item) => (
                <span
                  key={item.label}
                  className={item.active ? "web-004-sel" : undefined}
                >
                  {item.label}
                </span>
              ))}
            </aside>

            <div className="web-004-main">
              <div className="web-004-top">
                <span>Residential portfolio</span>
                <span>All properties⌄</span>
              </div>
              <div className="web-004-overview-title">Overview</div>

              <div className="web-004-kpis">
                {KPIS.map((kpi) => (
                  <div key={kpi.label} className="web-004-kpi">
                    <small>{kpi.label}</small>
                    <b>{kpi.value}</b>
                    <em>{kpi.note}</em>
                  </div>
                ))}
              </div>

              <div className="web-004-table">
                <b>Recent property activity</b>
                {RECENT_ACTIVITY.map((row) => (
                  <div key={row.name} className="web-004-table-row">
                    <span>{row.name}</span>
                    <span>{row.units}</span>
                    <span className="web-004-status">{row.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
