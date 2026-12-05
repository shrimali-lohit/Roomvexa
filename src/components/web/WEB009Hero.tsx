import React from "react";
import Link from "next/link";

const WORKSPACE_MODULES = [
  { icon: "🏘️", title: "Properties & units", subtitle: "Portfolio structure" },
  { icon: "👥", title: "Tenants & residents", subtitle: "People and records" },
  { icon: "📄", title: "Leases & stays", subtitle: "Occupancy lifecycle" },
  { icon: "💳", title: "Payments", subtitle: "Collections tracking" },
  { icon: "🛠️", title: "Maintenance", subtitle: "Work orders" },
  { icon: "📊", title: "Reports", subtitle: "Operational insights" },
  { icon: "🔔", title: "Notifications", subtitle: "Team follow-ups" },
  { icon: "🔐", title: "Access & roles", subtitle: "Team permissions" },
];

/**
 * Centered hero banner and eight-module workspace overview panel for WEB-009 (/features).
 */
export function WEB009Hero() {
  return (
    <section className="web-009-hero">
      <div className="web-009-wrap">
        <div className="web-009-hero-inner">
          <span className="web-009-eyebrow">
            ⚙️ Roomvexa platform capabilities
          </span>
          <h1>
            One platform. The tools to manage <em>every detail.</em>
          </h1>
          <p className="web-009-lead">
            From property setup and occupancy to leases, payments, maintenance
            and reporting—Roomvexa brings essential property workflows into one
            connected workspace.
          </p>
          <div className="web-009-hero-buttons">
            <Link
              className="web-009-btn web-009-btn-primary"
              href="/features#contact"
            >
              Book a personalised demo →
            </Link>
            <Link
              className="web-009-btn web-009-btn-ghost"
              href="/features#property"
            >
              Explore all features
            </Link>
          </div>
          <div className="web-009-micro">
            A shared platform experience across supported property management
            workflows.
          </div>
        </div>

        <div className="web-009-platform">
          <div className="web-009-platform-head">
            <span>Roomvexa workspace · Capability overview</span>
            <span className="web-009-pill">Connected modules</span>
          </div>
          <div className="web-009-platform-grid">
            {WORKSPACE_MODULES.map((mod) => (
              <div key={mod.title} className="web-009-module">
                <div className="web-009-module-ico" aria-hidden="true">
                  {mod.icon}
                </div>
                <b>{mod.title}</b>
                <small>{mod.subtitle}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
