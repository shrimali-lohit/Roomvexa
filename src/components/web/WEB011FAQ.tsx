import React from "react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Are all integrations shown already available?",
    answer:
      "No. The provider names and categories are examples for discovery. Current production availability, certification and plan eligibility must be confirmed by the Roomvexa team.",
  },
  {
    question: "Can Roomvexa integrate with our existing software?",
    answer:
      "Potentially, subject to the provider’s API capabilities, access permissions, technical compatibility, security requirements and agreed scope.",
  },
  {
    question: "Are integrations included in the subscription?",
    answer:
      "That depends on the integration, provider fees, usage volumes and commercial agreement. Any recurring or one-time charges should be confirmed in the quote.",
  },
  {
    question: "Can we request a custom integration?",
    answer:
      "You can share the use case for technical assessment. Feasibility, timeline, maintenance responsibility and cost need to be agreed before development begins.",
  },
  {
    question: "How is integration data secured?",
    answer:
      "The design and implementation should define authentication, least-privilege access, data minimisation, secure credential handling, logging and failure handling for each connection.",
  },
  {
    question: "Can we add integrations later?",
    answer:
      "Additional integrations can be evaluated as your workflows evolve, subject to product compatibility and the applicable commercial and technical scope.",
  },
];

/**
 * Interactive six-item add-ons & integrations FAQ disclosure section for WEB-011 (/integrations#faq).
 */
export function WEB011FAQ() {
  return (
    <section className="web-011-section" id="faq">
      <div className="web-011-wrap">
        <div className="web-011-center">
          <div className="web-011-kicker">FAQs</div>
          <h2>Add-ons &amp; integrations questions</h2>
          <p className="web-011-sub">
            Understand what to validate before selecting an additional
            capability.
          </p>
        </div>

        <div className="web-011-faq">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
