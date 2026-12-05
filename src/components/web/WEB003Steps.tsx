import React from "react";

const STEPS = [
  {
    num: "01",
    title: "Choose your property model",
    description:
      "Start with the solution that matches your properties and operating needs.",
  },
  {
    num: "02",
    title: "Explore the workflows",
    description:
      "Review the capabilities relevant to your team, residents, guests and operations.",
  },
  {
    num: "03",
    title: "Plan your next step",
    description:
      "Talk with the team about a walkthrough, onboarding and the right plan.",
  },
];

/**
 * Three-step Get Started onboarding section for WEB-003 (/solutions).
 */
export function WEB003Steps() {
  return (
    <section className="web-003-section web-003-alt">
      <div className="web-003-wrap">
        <div className="web-003-head">
          <span className="web-003-tag">GET STARTED</span>
          <h2>
            Move from scattered tasks to{" "}
            <span className="web-003-grad">connected operations.</span>
          </h2>
          <p>
            A straightforward path to explore the platform and understand what
            fits your portfolio.
          </p>
        </div>

        <div className="web-003-steps">
          {STEPS.map((step) => (
            <article key={step.num} className="web-003-step">
              <div className="web-003-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
