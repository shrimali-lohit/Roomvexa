import React from "react";

const WORKFLOW_STEPS = [
  {
    num: "STEP 01",
    title: "Record the reservation",
    description:
      "Keep booking dates, property details and guest information together.",
  },
  {
    num: "STEP 02",
    title: "Prepare the property",
    description:
      "Plan housekeeping, inspections and any required maintenance.",
  },
  {
    num: "STEP 03",
    title: "Manage the stay",
    description:
      "Coordinate guest information, check-in and service requests.",
  },
  {
    num: "STEP 04",
    title: "Close & reset",
    description:
      "Record check-out, complete turnover tasks and prepare for the next booking.",
  },
];

/**
 * Four-step operating rhythm workflow section (#workflow) for WEB-007 (/vacation-rental).
 */
export function WEB007Workflow() {
  return (
    <section className="web-007-section web-007-soft" id="workflow">
      <div className="web-007-wrap">
        <div className="web-007-center">
          <div className="web-007-kicker">A simple operating rhythm</div>
          <h2>From reservation to ready-to-welcome</h2>
          <p className="web-007-sub">
            Give every stay a clear operational path, from booking details to
            the next guest’s arrival.
          </p>
        </div>

        <div className="web-007-steps">
          {WORKFLOW_STEPS.map((step) => (
            <div key={step.num} className="web-007-step">
              <div className="web-007-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
