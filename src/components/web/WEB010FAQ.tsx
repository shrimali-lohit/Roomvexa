import React from "react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How is Roomvexa pricing calculated?",
    answer:
      "Pricing should be scoped around property type, portfolio size, number of users, selected modules and any integration or onboarding requirements. Contact the team for a quote.",
  },
  {
    question: "Are the plans and prices shown final?",
    answer:
      "No. This page presents a proposed plan structure for website design. Final plan names, feature entitlements, usage limits and prices need to be confirmed by the Roomvexa business team before publication.",
  },
  {
    question: "Can I start with one property and expand later?",
    answer:
      "The plan structure is designed to support a smaller starting configuration and expansion over time. Confirm upgrade paths, limits and any migration requirements with the team.",
  },
  {
    question: "Are integrations included?",
    answer:
      "Integration availability and any associated fees depend on the specific provider, technical scope and product configuration. Confirm supported integrations before purchasing.",
  },
  {
    question: "Is onboarding included?",
    answer:
      "Onboarding scope may vary by plan and implementation requirements. The quote should clearly state setup, data migration, training and support inclusions.",
  },
  {
    question: "Can I get a plan tailored to my property type?",
    answer:
      "Yes, the intended sales flow is to scope a configuration around residential, PG/hostel, student accommodation, vacation rental or commercial property operations.",
  },
];

/**
 * Interactive six-item pricing FAQ disclosure section for WEB-010 (/plans).
 */
export function WEB010FAQ() {
  return (
    <section className="web-010-section" id="faq">
      <div className="web-010-wrap">
        <div className="web-010-center">
          <div className="web-010-kicker">FAQs</div>
          <h2>Pricing questions, answered</h2>
          <p className="web-010-sub">
            A few details to help you evaluate the right Roomvexa configuration.
          </p>
        </div>

        <div className="web-010-faq">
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
