import React from "react";

const SOLUTIONS = [
  {
    icon: "🏢",
    title: "Residential",
    description:
      "Manage apartments, units, leases and tenant operations efficiently.",
    cta: "Explore Residential →",
  },
  {
    icon: "🛏️",
    title: "PG / Hostel",
    description: "Run your PG or hostel with room, bed and payment control.",
    cta: "Explore PG / Hostel →",
  },
  {
    icon: "🎓",
    title: "Student Accommodation",
    description:
      "Purpose-built tools for student housing and campus residences.",
    cta: "Explore Student Living →",
  },
  {
    icon: "🏡",
    title: "Vacation Rental",
    description: "Manage short stays, reservations, guests and experiences.",
    cta: "Explore Vacation Rental →",
  },
  {
    icon: "🏙️",
    title: "Commercial",
    description: "Handle commercial properties, leases and tenant operations.",
    cta: "Explore Commercial →",
  },
];

/**
 * Property vertical solutions showcase section for WEB-001.
 */
export function WEB001Solutions() {
  return (
    <section className="web-section web-section-alt" id="solutions">
      <div className="web-container">
        <div className="web-section-head">
          <span className="web-eyebrow">One platform. Many possibilities.</span>
          <h2>
            Solutions for <span className="web-gradient">Every Property</span>{" "}
            Business
          </h2>
          <p>
            Flexible tools designed around the way different property businesses
            operate.
          </p>
        </div>

        <div className="web-solutions">
          {SOLUTIONS.map((item) => (
            <article key={item.title} className="web-solution">
              <div className="web-solution-visual" aria-hidden="true">
                {item.icon}
              </div>
              <div className="web-solution-content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <a href="#features">{item.cta}</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
