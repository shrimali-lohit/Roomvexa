import React from "react";

const WORKFLOW_ITEMS = [
  {
    icon: "⌂",
    title: "Set Up Properties",
    subtitle: "Buildings, floors & units",
  },
  {
    icon: "♙",
    title: "Onboard Tenants",
    subtitle: "Profiles & lease details",
  },
  {
    icon: "₹",
    title: "Manage Payments",
    subtitle: "Rent & collections",
  },
  {
    icon: "🛠",
    title: "Run Operations",
    subtitle: "Maintenance & reporting",
  },
];

/**
 * Four-step How It Works workflow section for WEB-004 (/residential).
 */
export function WEB004Workflow() {
  return (
    <section className="web-004-section web-004-alt" id="workflow">
      <div className="web-004-wrap">
        <div className="web-004-head">
          <span className="web-004-tag">HOW IT WORKS</span>
          <h2>
            A more connected residential{" "}
            <span className="web-004-grad">management workflow.</span>
          </h2>
          <p>
            Structure your operations around the property lifecycle and the
            people involved.
          </p>
        </div>

        <div className="web-004-flow">
          {WORKFLOW_ITEMS.map((item) => (
            <div key={item.title} className="web-004-flowitem">
              <span className="web-004-ico" aria-hidden="true">
                {item.icon}
              </span>
              <b>{item.title}</b>
              <small>{item.subtitle}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
