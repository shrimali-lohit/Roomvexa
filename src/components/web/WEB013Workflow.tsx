import React from "react";

interface EnquiryStep {
  num: string;
  title: string;
  description: string;
}

const ENQUIRY_STEPS: EnquiryStep[] = [
  {
    num: "01",
    title: "Understand your setup",
    description:
      "Share your property type, portfolio size and current operating challenges.",
  },
  {
    num: "02",
    title: "Explore relevant workflows",
    description:
      "Walk through the product areas that align with your requirements.",
  },
  {
    num: "03",
    title: "Discuss next steps",
    description:
      "Review fit, configuration needs and a possible implementation approach.",
  },
];

/**
 * Three-step post-enquiry process section for WEB-013 (/contact).
 */
export function WEB013Workflow() {
  return (
    <section className="web-013-trust">
      <div className="web-013-wrap">
        <h2>What happens after you reach out?</h2>
        <p>
          A simple, transparent path from first enquiry to product evaluation.
        </p>

        <div className="web-013-steps">
          {ENQUIRY_STEPS.map((step) => (
            <article key={step.num} className="web-013-step">
              <div className="web-013-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
