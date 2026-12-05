import React from "react";

const PLATFORM_HIGHLIGHTS = [
  { icon: "⌂", label: "Property Management" },
  { icon: "♙", label: "Tenant & Guest Management" },
  { icon: "₹", label: "Payments & Finance" },
  { icon: "⚙", label: "Maintenance & Operations" },
  { icon: "▥", label: "Reports & Insights" },
  { icon: "✦", label: "Automation" },
];

const FEATURE_CARDS = [
  {
    icon: "⌂",
    title: "Property & Unit Management",
    description:
      "Organize properties, buildings, units, rooms and availability in one workspace.",
  },
  {
    icon: "♙",
    title: "Tenant & Guest Experience",
    description:
      "Keep profiles, communication, documents and important activity connected.",
  },
  {
    icon: "₹",
    title: "Payments & Finance",
    description:
      "Track charges, collections, payment status and financial activity.",
  },
  {
    icon: "🛠",
    title: "Maintenance Workflows",
    description:
      "Coordinate requests, work orders, assignments and resolution updates.",
  },
  {
    icon: "✦",
    title: "Automation & AI Assistance",
    description:
      "Reduce repetitive work with configurable workflows and AI-assisted tasks.",
  },
  {
    icon: "▥",
    title: "Reports & Insights",
    description:
      "Understand occupancy, revenue, collections and operational performance.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Set Up Your Portfolio",
    description:
      "Add your properties, configure units and invite the people who help run your operations.",
  },
  {
    num: "02",
    title: "Manage Daily Operations",
    description:
      "Coordinate tenants, guests, payments, maintenance and everyday workflows.",
  },
  {
    num: "03",
    title: "Track and Grow",
    description:
      "Use clear reports and operational insights to make informed decisions as you scale.",
  },
];

const MINI_BARS = ["30%", "48%", "42%", "65%", "58%", "82%", "96%"];

/**
 * Platform overview, feature grid, and 3-step onboarding preview for WEB-001.
 */
export function WEB001Features() {
  return (
    <>
      <section className="web-section" id="about">
        <div className="web-container web-platform-grid">
          <div>
            <span className="web-eyebrow">Connected property operations</span>
            <h2>
              One Platform.
              <br />
              <span className="web-gradient">Complete Control.</span>
            </h2>
            <p>
              From property setup to tenant and guest management, payments,
              maintenance and reporting — keep everyday operations connected in
              one place.
            </p>
            <div className="web-feature-list">
              {PLATFORM_HIGHLIGHTS.map((item) => (
                <div key={item.label} className="web-feature">
                  <span className="web-feature-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          <div className="web-mini-screen">
            <div className="web-mini-head">
              <span>Roomvexa Overview</span>
              <a href="#features" className="web-mini-link">
                View report →
              </a>
            </div>
            <div className="web-mini-row">
              <div className="web-mini-stat">
                <small>Properties</small>
                <b>48</b>
              </div>
              <div className="web-mini-stat">
                <small>Occupancy</small>
                <b>87%</b>
              </div>
              <div className="web-mini-stat">
                <small>Revenue</small>
                <b>₹12.4L</b>
              </div>
            </div>
            <div className="web-mini-chart" aria-hidden="true">
              {MINI_BARS.map((height, idx) => (
                <i key={idx} style={{ height }} />
              ))}
            </div>
            <p className="web-mini-caption">
              Illustrative product preview — sample figures
            </p>
          </div>
        </div>
      </section>

      <section className="web-section web-section-alt" id="features">
        <div className="web-container">
          <div className="web-section-head">
            <span className="web-eyebrow">Built for smoother operations</span>
            <h2>
              Everything You Need to{" "}
              <span className="web-gradient">Run Smarter</span>
            </h2>
            <p>
              Bring the essential parts of property operations together with
              clear workflows and useful insights.
            </p>
          </div>
          <div className="web-feature-grid">
            {FEATURE_CARDS.map((card) => (
              <div key={card.title} className="web-feature-card">
                <div className="web-feature-icon" aria-hidden="true">
                  {card.icon}
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="web-section" id="integrations">
        <div className="web-container">
          <div className="web-section-head">
            <span className="web-eyebrow">A simple path to get started</span>
            <h2>
              Get Started in{" "}
              <span className="web-gradient">Three Steps</span>
            </h2>
            <p>
              A clear setup journey helps your team move from scattered
              processes to connected operations.
            </p>
          </div>
          <div className="web-steps">
            {STEPS.map((step) => (
              <article key={step.num} className="web-step">
                <div className="web-step-num">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
