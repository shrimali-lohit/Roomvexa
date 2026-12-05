import React from "react";

const WORKFLOW_STEPS = [
  {
    num: "STEP 01",
    title: "Set up properties",
    description:
      "Structure your portfolio, buildings, units and operational details.",
  },
  {
    num: "STEP 02",
    title: "Manage occupancy",
    description:
      "Maintain tenant, resident, guest or booking records as relevant.",
  },
  {
    num: "STEP 03",
    title: "Run operations",
    description:
      "Coordinate payments, maintenance and everyday team tasks.",
  },
  {
    num: "STEP 04",
    title: "Review performance",
    description:
      "Use reports and portfolio views to guide next actions.",
  },
];

/**
 * Four-step platform workflow section for WEB-009 (/features).
 */
export function WEB009Workflow() {
  return (
    <section className="web-009-section web-009-soft">
      <div className="web-009-wrap">
        <div className="web-009-center">
          <div className="web-009-kicker">How it comes together</div>
          <h2>A consistent path from setup to oversight</h2>
        </div>

        <div className="web-009-steps">
          {WORKFLOW_STEPS.map((step) => (
            <div key={step.num} className="web-009-step">
              <div className="web-009-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
