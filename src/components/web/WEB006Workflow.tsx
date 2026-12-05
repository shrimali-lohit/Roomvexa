import React from "react";

const WORKFLOW_STEPS = [
  {
    num: "STEP 01",
    title: "Receive applications",
    description: "Record enquiries, applicant details and application progress.",
  },
  {
    num: "STEP 02",
    title: "Review & allocate",
    description:
      "Check eligibility and availability, then assign a room or bed.",
  },
  {
    num: "STEP 03",
    title: "Manage the stay",
    description:
      "Coordinate fees, resident information and service requests.",
  },
  {
    num: "STEP 04",
    title: "Complete move-out",
    description:
      "Track departure, room readiness and the next allocation cycle.",
  },
];

/**
 * Connected four-step workflow section (#operations) for WEB-006.
 */
export function WEB006Workflow() {
  return (
    <section className="web-006-section" id="operations">
      <div className="web-006-wrap">
        <div className="web-006-center">
          <div className="web-006-kicker">A connected workflow</div>
          <h2>Make every handover easier</h2>
          <p className="web-006-sub">
            Give admissions, residence teams and finance staff a shared
            operational picture.
          </p>
        </div>

        <div className="web-006-steps">
          {WORKFLOW_STEPS.map((step) => (
            <div key={step.num} className="web-006-step">
              <div className="web-006-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
