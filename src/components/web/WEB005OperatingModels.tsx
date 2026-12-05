import React from "react";

const OPERATING_MODELS = [
  {
    icon: "⌂",
    title: "Single Property Operators",
    description:
      "Manage one hostel with a clear view of residents, rooms, rent and maintenance.",
  },
  {
    icon: "▦",
    title: "Multi-building Operators",
    description:
      "Coordinate room inventory and occupancy across multiple buildings.",
  },
  {
    icon: "▥",
    title: "Growing PG Businesses",
    description:
      "Build consistent workflows as your property portfolio expands.",
  },
];

/**
 * Three-card operating model section for WEB-005 (/pg-hostel).
 */
export function WEB005OperatingModels() {
  return (
    <section className="web-005-section web-005-alt">
      <div className="web-005-wrap">
        <div className="web-005-head">
          <span className="web-005-tag">BUILT FOR YOUR OPERATING MODEL</span>
          <h2>
            Support for single hostels and{" "}
            <span className="web-005-grad">growing portfolios.</span>
          </h2>
          <p>
            Keep your operational view structured as you add more rooms,
            buildings or locations.
          </p>
        </div>

        <div className="web-005-grid3">
          {OPERATING_MODELS.map((card) => (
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
