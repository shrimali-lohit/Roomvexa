import React from "react";

const FEATURE_CARDS = [
  {
    icon: "⌂",
    title: "Property & Unit Management",
    description:
      "Organize multiple properties, buildings, floors and units with clear occupancy and availability views.",
  },
  {
    icon: "♙",
    title: "Tenant Management",
    description:
      "Maintain tenant profiles, onboarding information, contacts and tenancy-related records.",
  },
  {
    icon: "▤",
    title: "Lease Management",
    description:
      "Track lease terms, start and end dates, renewals and important tenancy milestones.",
  },
  {
    icon: "₹",
    title: "Rent & Payment Tracking",
    description:
      "Monitor rent schedules, invoices, outstanding balances and payment history.",
  },
  {
    icon: "🛠",
    title: "Maintenance & Work Orders",
    description:
      "Record service requests, assign work, track progress and maintain resolution history.",
  },
  {
    icon: "▥",
    title: "Reports & Portfolio Insights",
    description:
      "Review occupancy, collections, lease activity and operational performance across properties.",
  },
];

/**
 * Six residential feature cards section for WEB-004 (/residential).
 */
export function WEB004Features() {
  return (
    <section className="web-004-section web-004-alt" id="features">
      <div className="web-004-wrap">
        <div className="web-004-head">
          <span className="web-004-tag">RESIDENTIAL OPERATIONS</span>
          <h2>
            Everything connected, from{" "}
            <span className="web-004-grad">property to resident.</span>
          </h2>
          <p>
            Bring the key stages of residential property management into a
            consistent operational flow.
          </p>
        </div>

        <div className="web-004-grid3">
          {FEATURE_CARDS.map((card) => (
            <article key={card.title} className="web-004-card">
              <div className="web-004-ico" aria-hidden="true">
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
