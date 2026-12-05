import React from "react";

interface WorkflowStep {
  num: string;
  title: string;
  description: string;
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    num: "STEP 01",
    title: "Share your needs",
    description:
      "Tell us your property type, systems and the process you want to improve.",
  },
  {
    num: "STEP 02",
    title: "Validate feasibility",
    description:
      "Review provider support, API access, security and technical constraints.",
  },
  {
    num: "STEP 03",
    title: "Agree the scope",
    description:
      "Confirm data flows, responsibilities, pricing and delivery expectations.",
  },
  {
    num: "STEP 04",
    title: "Test & activate",
    description:
      "Validate the workflow and monitor it after the agreed rollout.",
  },
];

/**
 * Four-step integration discovery and rollout workflow for WEB-011 (/integrations#setup).
 */
export function WEB011Workflow() {
  return (
    <section className="web-011-section web-011-section-soft" id="setup">
      <div className="web-011-wrap">
        <div className="web-011-center">
          <div className="web-011-kicker">How it works</div>
          <h2>From requirement to reliable workflow</h2>
          <p className="web-011-sub">
            A clear process helps keep integrations useful, supportable and
            aligned with your operating model.
          </p>
        </div>

        <div className="web-011-steps">
          {WORKFLOW_STEPS.map((step) => (
            <div key={step.num} className="web-011-step">
              <div className="web-011-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
