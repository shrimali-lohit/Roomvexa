import React from "react";

const FAQS = [
  {
    question: "Who is this solution designed for?",
    answer:
      "It is designed for operators managing student residences, purpose-built student accommodation and multi-property student housing portfolios.",
  },
  {
    question: "Can we manage multiple buildings?",
    answer:
      "The solution concept is designed around managing residences, buildings, rooms and beds within a connected portfolio view. Confirm exact limits and configuration during product evaluation.",
  },
  {
    question: "Can we track applications and room allocation together?",
    answer:
      "The intended workflow connects application progress with room and bed availability so teams can coordinate review and allocation.",
  },
  {
    question: "Does Roomvexa process student fee payments?",
    answer:
      "This page presents fee tracking and payment-status visibility. Available payment gateway options and online collection workflows should be confirmed against the configured plan.",
  },
  {
    question: "Can guardians receive updates?",
    answer:
      "Guardian communication can be considered as part of the student accommodation workflow. Confirm the channels and automation available in the current product configuration.",
  },
];

/**
 * Expandable FAQ section (#faq) using native accessible <details>/<summary> elements.
 */
export function WEB006FAQ() {
  return (
    <section className="web-006-section" id="faq">
      <div className="web-006-wrap">
        <div className="web-006-center">
          <div className="web-006-kicker">FAQs</div>
          <h2>Questions, answered</h2>
          <p className="web-006-sub">
            A few things to consider when evaluating student accommodation
            software.
          </p>
        </div>

        <div className="web-006-faq">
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
