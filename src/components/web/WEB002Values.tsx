import React from "react";

const PRINCIPLES = [
  {
    icon: "◎",
    title: "Clarity over complexity",
    description:
      "Make essential information easier to find, understand and act on.",
  },
  {
    icon: "↔",
    title: "Connected workflows",
    description:
      "Bring property, people, finance and operations into a joined-up experience.",
  },
  {
    icon: "✦",
    title: "Practical innovation",
    description:
      "Use automation and AI thoughtfully to reduce repetitive work where it adds value.",
  },
  {
    icon: "▣",
    title: "Designed to scale",
    description:
      "Support different property models and evolving operational needs.",
  },
  {
    icon: "♙",
    title: "People-first experience",
    description:
      "Consider owners, managers, staff, tenants and guests in the experience.",
  },
  {
    icon: "✓",
    title: "Trust and responsibility",
    description:
      "Build with attention to access, data handling and reliable product behavior.",
  },
];

/**
 * What Guides Us — 6 principle cards section for WEB-002 (/about).
 */
export function WEB002Values() {
  return (
    <section className="web-002-section web-002-alt" id="values">
      <div className="web-002-wrap">
        <div className="web-002-head">
          <span className="web-002-tag">WHAT GUIDES US</span>
          <h2>
            Built around the way property teams{" "}
            <span className="web-002-grad">actually work.</span>
          </h2>
          <p>
            Our product approach focuses on useful workflows, connected
            information and a dependable experience.
          </p>
        </div>

        <div className="web-002-cards">
          {PRINCIPLES.map((item) => (
            <article key={item.title} className="web-002-card">
              <div className="web-002-ico" aria-hidden="true">
                {item.icon}
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
