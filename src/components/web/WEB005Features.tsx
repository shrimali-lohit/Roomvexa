import React from "react";

const FEATURE_CARDS = [
  {
    icon: "▦",
    title: "Room & Bed Allocation",
    description:
      "Manage room configurations, bed capacity, availability and resident assignments.",
  },
  {
    icon: "♙",
    title: "Resident Onboarding",
    description:
      "Maintain resident profiles, contact details, documents and move-in information.",
  },
  {
    icon: "◷",
    title: "Occupancy Tracking",
    description:
      "Understand occupied, vacant and reserved beds across buildings and properties.",
  },
  {
    icon: "₹",
    title: "Rent & Fee Collection",
    description:
      "Track rent schedules, deposits, recurring charges, dues and payment records.",
  },
  {
    icon: "🍽",
    title: "Mess & Meal Operations",
    description:
      "Plan meal schedules, resident meal preferences and mess-related operational records.",
  },
  {
    icon: "🛠",
    title: "Maintenance & Complaints",
    description:
      "Log resident issues, assign work and monitor maintenance progress.",
  },
];

/**
 * Six hostel operations feature cards section for WEB-005 (/pg-hostel).
 */
export function WEB005Features() {
  return (
    <section className="web-005-section web-005-alt" id="features">
      <div className="web-005-wrap">
        <div className="web-005-head">
          <span className="web-005-tag">HOSTEL OPERATIONS</span>
          <h2>
            From room allocation to resident services,{" "}
            <span className="web-005-grad">stay organized.</span>
          </h2>
          <p>
            Bring the operational essentials of a PG or hostel into a single,
            structured workflow.
          </p>
        </div>

        <div className="web-005-grid3">
          {FEATURE_CARDS.map((card) => (
            <article key={card.title} className="web-005-card">
              <div className="web-005-ico" aria-hidden="true">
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
