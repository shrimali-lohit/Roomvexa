import React from "react";

const FAQS = [
  {
    question: "Who is Roomvexa’s vacation rental solution for?",
    answer:
      "It is designed for independent hosts, holiday-home operators and teams managing multiple short-stay rental properties.",
  },
  {
    question: "Can I manage multiple rental properties?",
    answer:
      "The product experience is designed around a portfolio view, with property-level details and operational visibility. Confirm supported limits and configuration during product evaluation.",
  },
  {
    question: "Can I track reservations and availability?",
    answer:
      "The workflow presented here includes booking records and an availability calendar. Channel integrations and automatic synchronisation should be confirmed against the current product configuration.",
  },
  {
    question: "Does Roomvexa connect with booking platforms?",
    answer:
      "Specific channel-manager and OTA integrations are not promised on this page. Confirm supported platforms and integration status with the Roomvexa team.",
  },
  {
    question: "Can teams manage housekeeping and maintenance?",
    answer:
      "The workflow includes housekeeping tasks, turnover checklists and maintenance tracking. Exact assignment, notification and automation features depend on the configured product modules.",
  },
  {
    question: "Can I track rental revenue?",
    answer:
      "The page illustrates revenue summaries and property-level reporting. Confirm the available financial reports and accounting integrations during your demo.",
  },
];

/**
 * Six-question FAQ section (#faq) using accessible <details>/<summary> disclosures for WEB-007.
 */
export function WEB007FAQ() {
  return (
    <section className="web-007-section" id="faq">
      <div className="web-007-wrap">
        <div className="web-007-center">
          <div className="web-007-kicker">FAQs</div>
          <h2>Questions, answered</h2>
          <p className="web-007-sub">
            A few things to consider when evaluating vacation rental management
            software.
          </p>
        </div>

        <div className="web-007-faq">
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
