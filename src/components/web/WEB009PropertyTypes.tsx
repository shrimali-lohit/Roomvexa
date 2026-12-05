import React from "react";

const PLATFORM_CARDS = [
  {
    icon: "🏠",
    title: "Residential",
    description:
      "Properties, units, tenants, leases, rent and maintenance workflows.",
  },
  {
    icon: "🛏️",
    title: "PG & Hostel",
    description:
      "Room and bed allocation, resident records, fees and hostel operations.",
  },
  {
    icon: "🎓",
    title: "Student Accommodation",
    description:
      "Applications, allocation, student records and residence operations.",
  },
  {
    icon: "🌴",
    title: "Vacation Rental",
    description:
      "Reservations, availability, guest stays and property turnover.",
  },
  {
    icon: "🏢",
    title: "Commercial",
    description:
      "Buildings, business tenants, lease administration and rent tracking.",
  },
  {
    icon: "🔗",
    title: "Shared platform",
    description:
      "Common operational foundations, team access and reporting concepts.",
  },
];

/**
 * Six property-type and shared-platform cards section for WEB-009 (/features).
 */
export function WEB009PropertyTypes() {
  return (
    <section className="web-009-section">
      <div className="web-009-wrap">
        <div className="web-009-center">
          <div className="web-009-kicker">Designed around your operation</div>
          <h2>One platform foundation, different property workflows</h2>
          <p className="web-009-sub">
            Roomvexa brings shared management concepts together while
            recognising that each property type has its own operational needs.
          </p>
        </div>

        <div className="web-009-grid3">
          {PLATFORM_CARDS.map((card) => (
            <article key={card.title} className="web-009-feature">
              <div className="web-009-ico" aria-hidden="true">
                {card.icon}
              </div>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
