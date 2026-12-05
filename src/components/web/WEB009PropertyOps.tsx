import React from "react";
import Link from "next/link";

const PROPERTY_OPS_CARDS = [
  {
    icon: "🏢",
    title: "Property portfolio",
    description:
      "Organise properties, buildings and sites with a consistent portfolio view.",
    ctaLabel: "Explore property workflows →",
  },
  {
    icon: "🚪",
    title: "Units, rooms & beds",
    description:
      "Track unit details, room inventory, bed capacity and occupancy status.",
    ctaLabel: "Explore inventory →",
  },
  {
    icon: "👤",
    title: "Tenant & resident records",
    description:
      "Keep profiles, contact information, documents and occupancy details organised.",
    ctaLabel: "Explore people management →",
  },
  {
    icon: "📑",
    title: "Leases & agreements",
    description:
      "Maintain lease details, key dates, agreement records and lifecycle status.",
    ctaLabel: "Explore lease workflows →",
  },
  {
    icon: "🗓️",
    title: "Bookings & availability",
    description:
      "Coordinate reservations, stay dates and availability for short-term rentals.",
    ctaLabel: "Explore booking workflows →",
  },
  {
    icon: "🔄",
    title: "Move-in & move-out",
    description:
      "Keep onboarding, check-in, departure and unit handover steps visible.",
    ctaLabel: "Explore occupancy lifecycle →",
  },
];

/**
 * Six Property Operations capability cards section (#property) for WEB-009 (/features).
 */
export function WEB009PropertyOps() {
  return (
    <section className="web-009-section" id="property">
      <div className="web-009-wrap">
        <div className="web-009-center">
          <div className="web-009-kicker">Property operations</div>
          <h2>Organise the assets and people you manage</h2>
          <p className="web-009-sub">
            Build a reliable operational foundation with structured property,
            unit, tenant and occupancy records.
          </p>
        </div>

        <div className="web-009-grid3">
          {PROPERTY_OPS_CARDS.map((card) => (
            <article key={card.title} className="web-009-feature">
              <div className="web-009-ico" aria-hidden="true">
                {card.icon}
              </div>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
              <Link className="web-009-feature-link" href="/features#contact">
                {card.ctaLabel}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
