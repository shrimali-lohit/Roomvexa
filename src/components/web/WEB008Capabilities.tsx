import React from "react";

const CAPABILITY_CARDS = [
  {
    icon: "🏙️",
    title: "Building & unit management",
    description:
      "Organise buildings, floors, commercial units, areas, amenities and occupancy status.",
  },
  {
    icon: "🤝",
    title: "Tenant management",
    description:
      "Maintain tenant profiles, business contacts, occupancy details and important records.",
  },
  {
    icon: "📄",
    title: "Lease administration",
    description:
      "Track lease terms, start and end dates, renewal milestones and key documents.",
  },
  {
    icon: "💳",
    title: "Rent & charge tracking",
    description:
      "Monitor rent schedules, payment status, outstanding balances and recurring charges.",
  },
  {
    icon: "🛠️",
    title: "Maintenance & work orders",
    description:
      "Record issues, assign tasks, follow work progress and maintain service history.",
  },
  {
    icon: "📊",
    title: "Portfolio reports",
    description:
      "Review occupancy, lease milestones, rent collection and operational performance.",
  },
];

/**
 * Six commercial property capability cards section for WEB-008 (/commercial).
 */
export function WEB008Capabilities() {
  return (
    <section className="web-008-section">
      <div className="web-008-wrap">
        <div className="web-008-center">
          <div className="web-008-kicker">
            Commercial operations, connected
          </div>
          <h2>Everything your property team needs in one view</h2>
          <p className="web-008-sub">
            Keep property-level information and portfolio-wide operations
            organised as your commercial assets grow.
          </p>
        </div>

        <div className="web-008-grid3">
          {CAPABILITY_CARDS.map((card) => (
            <article key={card.title} className="web-008-feature">
              <div className="web-008-ico" aria-hidden="true">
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
