import React from "react";
import Link from "next/link";

const SOLUTION_CARDS = [
  {
    id: "residential",
    emoji: "🏢",
    title: "Residential Property",
    description:
      "Manage residential portfolios, units, leases and tenant operations with a clearer day-to-day view.",
    bullets: [
      "Property and unit management",
      "Tenant and lease workflows",
      "Rent, invoices and collections",
    ],
    ctaLabel: "Explore Residential →",
    href: "/solutions#contact",
  },
  {
    id: "pg-hostel",
    emoji: "🛏️",
    title: "PG / Hostel",
    description:
      "Keep rooms, beds, occupancy, residents and payments organized across your PG or hostel.",
    bullets: [
      "Room and bed allocation",
      "Tenant onboarding",
      "Billing and payment tracking",
    ],
    ctaLabel: "Explore PG / Hostel →",
    href: "/solutions#contact",
  },
  {
    id: "student-accommodation",
    emoji: "🎓",
    title: "Student Accommodation",
    description:
      "Support student housing operations with workflows for applications, residents and campus living.",
    bullets: [
      "Student applications",
      "Room allocation and occupancy",
      "Resident services and communication",
    ],
    ctaLabel: "Explore Student Housing →",
    href: "/solutions#contact",
  },
  {
    id: "vacation-rental",
    emoji: "🏡",
    title: "Vacation Rental",
    description:
      "Coordinate short-stay reservations, guest journeys and property operations in one place.",
    bullets: [
      "Reservations and availability",
      "Guest communication",
      "Housekeeping and stay operations",
    ],
    ctaLabel: "Explore Vacation Rental →",
    href: "/solutions#contact",
  },
  {
    id: "commercial",
    emoji: "🏙️",
    title: "Commercial Property",
    description:
      "Organize commercial spaces, lease activity, tenant services and property operations.",
    bullets: [
      "Commercial units and leases",
      "Tenant and service workflows",
      "Finance and portfolio reporting",
    ],
    ctaLabel: "Explore Commercial →",
    href: "/solutions#contact",
  },
  {
    id: "connected-platform",
    emoji: "✦",
    title: "One Connected Platform",
    description:
      "Bring the common building blocks of property management together as your portfolio evolves.",
    bullets: [
      "Shared operational visibility",
      "Role-aware workflows",
      "Reporting and automation",
    ],
    ctaLabel: "See how it works →",
    href: "/solutions#approach",
  },
];

/**
 * Six-card property solutions showcase grid for WEB-003 (/solutions).
 */
export function WEB003SolutionCards() {
  return (
    <section className="web-003-section web-003-alt" id="solutions">
      <div className="web-003-wrap">
        <div className="web-003-head">
          <span className="web-003-tag">FIND YOUR SOLUTION</span>
          <h2>
            Purpose-built workflows for{" "}
            <span className="web-003-grad">different property models.</span>
          </h2>
          <p>
            Choose the property type that best describes your business to
            explore its dedicated capabilities.
          </p>
        </div>

        <div className="web-003-grid">
          {SOLUTION_CARDS.map((card) => (
            <article key={card.id} id={card.id} className="web-003-card">
              <div className="web-003-visual" aria-hidden="true">
                {card.emoji}
              </div>
              <div className="web-003-content">
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <ul>
                  {card.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
                <Link className="web-003-card-link" href={card.href}>
                  {card.ctaLabel}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
