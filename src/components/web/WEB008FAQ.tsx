import React from "react";

const FAQS = [
  {
    question: "Who is this solution designed for?",
    answer:
      "It is designed for commercial property owners, asset operators and teams managing offices, retail units, business parks and mixed-use properties.",
  },
  {
    question: "Can I manage multiple buildings and units?",
    answer:
      "The solution concept supports a portfolio view across buildings, floors and units. Confirm supported limits and configuration with the Roomvexa team.",
  },
  {
    question: "Can I track lease expiries and renewals?",
    answer:
      "The page presents lease records and milestone tracking as core workflows. Confirm the exact reminder and notification options available in your product configuration.",
  },
  {
    question: "Can I track rent and recurring charges?",
    answer:
      "The experience includes rent schedule and payment-status visibility. Confirm support for additional charge types, payment collection and accounting workflows during product evaluation.",
  },
  {
    question: "Can tenants submit maintenance requests?",
    answer:
      "Maintenance and work-order tracking are represented as operational capabilities. Confirm tenant-facing request portals and notification channels against the current release.",
  },
  {
    question: "Does it support accounting or lease integrations?",
    answer:
      "Specific third-party integrations are not assumed on this page. Ask the Roomvexa team to confirm currently supported integrations and any planned connectors.",
  },
];

/**
 * Six-question FAQ section (#faq) using accessible <details>/<summary> disclosures for WEB-008.
 */
export function WEB008FAQ() {
  return (
    <section className="web-008-section" id="faq">
      <div className="web-008-wrap">
        <div className="web-008-center">
          <div className="web-008-kicker">FAQs</div>
          <h2>Questions, answered</h2>
          <p className="web-008-sub">
            A few things to consider when evaluating commercial property
            management software.
          </p>
        </div>

        <div className="web-008-faq">
          {FAQS.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
