import React from "react";

const WORKFLOW_STEPS = [
  {
    num: "STEP 01",
    title: "Set up the asset",
    description:
      "Record buildings, floors, units, areas and occupancy details.",
  },
  {
    num: "STEP 02",
    title: "Onboard the tenant",
    description:
      "Maintain tenant information, lease records and key documents.",
  },
  {
    num: "STEP 03",
    title: "Manage the tenancy",
    description:
      "Track rent schedules, service requests and maintenance work.",
  },
  {
    num: "STEP 04",
    title: "Review & renew",
    description:
      "Monitor performance, lease milestones and upcoming decisions.",
  },
];

/**
 * Repeatable four-step operating workflow section (#operations) for WEB-008.
 */
export function WEB008Workflow() {
  return (
    <section className="web-008-section web-008-soft" id="operations">
      <div className="web-008-wrap">
        <div className="web-008-center">
          <div className="web-008-kicker">A repeatable operating workflow</div>
          <h2>From vacant unit to managed tenancy</h2>
          <p className="web-008-sub">
            Create a clear operational sequence for leasing, tenant servicing
            and ongoing property care.
          </p>
        </div>

        <div className="web-008-steps">
          {WORKFLOW_STEPS.map((step) => (
            <div key={step.num} className="web-008-step">
              <div className="web-008-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
