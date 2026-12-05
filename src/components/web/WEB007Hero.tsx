import React from "react";
import Link from "next/link";

const HERO_METRICS = [
  { label: "Properties", value: "18" },
  { label: "Upcoming stays", value: "26" },
  { label: "Occupancy", value: "78%" },
];

const UPCOMING_STAYS = [
  {
    prefix: "Next check-in",
    property: "Villa Palm Retreat",
    when: "Today · 2:00 PM",
  },
  {
    prefix: "Next check-out",
    property: "Coastal Escape",
    when: "Tomorrow",
  },
];

/**
 * Hero section with Vacation Rental Overview preview and CSS villa illustration for WEB-007.
 */
export function WEB007Hero() {
  return (
    <section className="web-007-hero">
      <div className="web-007-wrap web-007-hero-grid">
        <div>
          <span className="web-007-eyebrow">🏡 Vacation rental management</span>
          <h1>
            More control over every <em>stay.</em>
          </h1>
          <p className="web-007-lead">
            Manage properties, reservations, availability, guest details,
            housekeeping and maintenance in one organised workspace—so your team
            can focus on better stays.
          </p>
          <div className="web-007-hero-buttons">
            <Link
              className="web-007-btn web-007-btn-primary"
              href="/vacation-rental#contact"
            >
              Book a personalised demo →
            </Link>
            <Link
              className="web-007-btn web-007-btn-ghost"
              href="/vacation-rental#capabilities"
            >
              Explore capabilities
            </Link>
          </div>
          <div className="web-007-micro">
            For independent hosts, holiday-home operators and multi-property
            rental teams.
          </div>
        </div>

        <div
          className="web-007-preview"
          aria-label="Illustrative vacation rental overview preview"
        >
          <div className="web-007-preview-top">
            <span>Vacation rental overview</span>
            <span className="web-007-live">● Portfolio view</span>
          </div>

          <div className="web-007-hero-photo" aria-hidden="true">
            <div className="web-007-villa" />
            <div className="web-007-palmtree" />
          </div>

          <div className="web-007-booking-row">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label} className="web-007-metric">
                <small>{metric.label}</small>
                <strong>{metric.value}</strong>
              </div>
            ))}
          </div>

          {UPCOMING_STAYS.map((stay) => (
            <div key={stay.property} className="web-007-booking-list">
              <span>
                {stay.prefix} · <b>{stay.property}</b>
              </span>
              <b>{stay.when}</b>
            </div>
          ))}

          <div className="web-007-disclaimer">
            Illustrative dashboard and booking data.
          </div>
        </div>
      </div>
    </section>
  );
}
