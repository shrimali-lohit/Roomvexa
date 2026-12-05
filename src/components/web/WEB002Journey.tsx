import React from "react";

const MILESTONES = [
  {
    num: "01",
    title: "Understand the property model",
    description:
      "Organize properties, buildings, units, rooms and the operating structure.",
  },
  {
    num: "02",
    title: "Connect people and processes",
    description:
      "Coordinate tenants, guests, staff, payments, service requests and everyday work.",
  },
  {
    num: "03",
    title: "Improve visibility and decisions",
    description:
      "Bring reporting, automation and insights into the same workspace.",
  },
];

/**
 * Our Product Journey — 3-stage timeline section for WEB-002 (/about).
 */
export function WEB002Journey() {
  return (
    <section className="web-002-section" id="journey">
      <div className="web-002-wrap">
        <div className="web-002-head">
          <span className="web-002-tag">OUR PRODUCT JOURNEY</span>
          <h2>
            One platform,{" "}
            <span className="web-002-grad">evolving with your needs.</span>
          </h2>
          <p>
            Roomvexa brings multiple property use cases into a consistent
            experience.
          </p>
        </div>

        <div className="web-002-timeline">
          {MILESTONES.map((step) => (
            <article key={step.num} className="web-002-mile">
              <span className="web-002-num">{step.num}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
