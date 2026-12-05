import React from "react";
import Link from "next/link";

const OVERVIEW_STATS = [
  { label: "Total beds", value: "480" },
  { label: "Occupied", value: "412" },
  { label: "Applications", value: "36" },
];

const BUILDING_OCCUPANCY = [
  { name: "North Hall", width: "91%" },
  { name: "East Residence", width: "84%" },
  { name: "Campus View", width: "78%" },
  { name: "West House", width: "88%" },
];

const RECENT_APPLICATIONS = [
  { initials: "AS", name: "A. Sharma", status: "Application received" },
  { initials: "MK", name: "M. Khan", status: "Documents pending" },
  { initials: "JP", name: "J. Patel", status: "Under review" },
];

/**
 * Hero section with illustrative student residence overview mockup for WEB-006.
 */
export function WEB006Hero() {
  return (
    <section className="web-006-hero">
      <div className="web-006-wrap web-006-hero-grid">
        <div>
          <span className="web-006-eyebrow">
            🎓 Student accommodation management
          </span>
          <h1>
            Make student housing <em>simpler to manage.</em>
          </h1>
          <p className="web-006-lead">
            Coordinate applications, room allocation, resident records,
            accommodation fees and day-to-day services from one connected
            workspace.
          </p>
          <div className="web-006-hero-buttons">
            <Link
              className="web-006-btn web-006-btn-primary"
              href="/student-accommodation#contact"
            >
              Book a personalised demo →
            </Link>
            <Link
              className="web-006-btn web-006-btn-ghost"
              href="/student-accommodation#capabilities"
            >
              Explore capabilities
            </Link>
          </div>
          <div className="web-006-micro">
            For student residences, managed accommodation and multi-property
            operators.
          </div>
        </div>

        <div
          className="web-006-visual"
          aria-label="Illustrative student residence overview"
        >
          <div className="web-006-dash-head">
            <b>Residence overview</b>
            <span className="web-006-pill">● Live overview</span>
          </div>

          <div className="web-006-stats">
            {OVERVIEW_STATS.map((stat) => (
              <div key={stat.label} className="web-006-stat">
                <small>{stat.label}</small>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>

          <div className="web-006-dash-body">
            <div className="web-006-panel">
              <div className="web-006-panel-title">
                Bed occupancy by building
              </div>
              {BUILDING_OCCUPANCY.map((building) => (
                <div key={building.name} className="web-006-barrow">
                  <span>{building.name}</span>
                  <div className="web-006-bar">
                    <i style={{ width: building.width }} />
                  </div>
                  <span>{building.width}</span>
                </div>
              ))}
            </div>

            <div className="web-006-panel">
              <div className="web-006-panel-title">Recent applications</div>
              {RECENT_APPLICATIONS.map((app) => (
                <div key={app.name} className="web-006-student">
                  <div className="web-006-avatar">{app.initials}</div>
                  <div>
                    {app.name}
                    <small>{app.status}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="web-006-disclaimer">
            Illustrative dashboard data for design preview.
          </div>
        </div>
      </div>
    </section>
  );
}
