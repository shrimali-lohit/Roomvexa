import React from "react";

const CAPABILITIES = [
  {
    icon: "🏘️",
    title: "Property portfolio",
    description:
      "Organise properties, units, amenities, house rules and property-specific information.",
  },
  {
    icon: "🗓️",
    title: "Reservations & stays",
    description:
      "Maintain booking records, guest details, check-in and check-out dates in one place.",
  },
  {
    icon: "📆",
    title: "Availability calendar",
    description:
      "Review booked, available and turnover dates across your rental properties.",
  },
  {
    icon: "🧳",
    title: "Guest management",
    description:
      "Keep guest profiles, stay details, preferences and important communication notes organised.",
  },
  {
    icon: "🧹",
    title: "Housekeeping operations",
    description:
      "Coordinate cleaning schedules, turnover checklists and property-readiness tasks.",
  },
  {
    icon: "🛠️",
    title: "Maintenance & reports",
    description:
      "Track repair requests, assign work and review operational and revenue summaries.",
  },
];

/**
 * Six vacation rental capability cards section for WEB-007 (/vacation-rental).
 */
export function WEB007CapabilitiesGrid() {
  return (
    <section className="web-007-section">
      <div className="web-007-wrap">
        <div className="web-007-center">
          <div className="web-007-kicker">Your rental operation, connected</div>
          <h2>Keep the details of every stay in sync</h2>
          <p className="web-007-sub">
            Bring reservations, property readiness, guest information and daily
            tasks into one shared operating view.
          </p>
        </div>

        <div className="web-007-grid3">
          {CAPABILITIES.map((card) => (
            <article key={card.title} className="web-007-feature">
              <div className="web-007-ico" aria-hidden="true">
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
