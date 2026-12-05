import React from "react";

const ORBIT_NODES = [
  {
    posClass: "web-002-n1",
    label: "⌂ Properties",
    detail: "Spaces & portfolios",
  },
  {
    posClass: "web-002-n2",
    label: "♙ People",
    detail: "Tenants & guests",
  },
  {
    posClass: "web-002-n3",
    label: "₹ Operations",
    detail: "Payments & workflows",
  },
  {
    posClass: "web-002-n4",
    label: "▥ Insights",
    detail: "Reports & visibility",
  },
];

/**
 * Hero section with CSS-based connected workspace orbit visual for WEB-002.
 */
export function WEB002Hero() {
  return (
    <section className="web-002-hero">
      <div className="web-002-wrap web-002-grid">
        <div>
          <span className="web-002-tag">ABOUT ROOMVEXA</span>
          <h1>
            Making Property Management{" "}
            <span className="web-002-grad">Work Better.</span>
          </h1>
          <p>
            Roomvexa is building a connected platform to help property teams
            bring everyday operations, people and information together — with
            greater clarity and control.
          </p>
          <div className="web-002-buttons">
            <a className="web-002-btn web-002-primary" href="#contact">
              Let&apos;s Talk →
            </a>
            <a className="web-002-btn web-002-secondary" href="#story">
              Discover Our Approach
            </a>
          </div>
        </div>

        <div className="web-002-visual">
          <b className="web-002-visual-title">One connected workspace</b>
          <div className="web-002-orbit">
            <div className="web-002-core">
              Roomvexa
              <small>Property platform</small>
            </div>
            {ORBIT_NODES.map((node) => (
              <div
                key={node.label}
                className={`web-002-node ${node.posClass}`}
              >
                {node.label}
                <small>{node.detail}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
