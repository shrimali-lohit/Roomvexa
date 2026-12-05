import React from "react";

const NEXT_STEPS = [
  {
    num: "01",
    title: "Add your first property",
    description:
      "Create a property record and define its address, units and basic details.",
  },
  {
    num: "02",
    title: "Set up your team",
    description:
      "Invite colleagues and configure access based on their responsibilities.",
  },
  {
    num: "03",
    title: "Configure workflows",
    description:
      "Review your tenant, payment, lease and maintenance processes.",
  },
] as const;

/**
 * Three recommended next-step cards for WEB-020 (/workspace-ready).
 */
export function WEB020NextSteps() {
  return (
    <>
      <h2 className="web-020-nexttitle">Recommended next steps</h2>
      <section className="web-020-tasks" aria-label="Recommended next steps">
        {NEXT_STEPS.map((step) => (
          <article key={step.num} className="web-020-task">
            <div className="web-020-num">{step.num}</div>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </article>
        ))}
      </section>
    </>
  );
}
