import React from "react";

const FINANCIAL_CARDS = [
  {
    icon: "💰",
    title: "Rent & fee schedules",
    description:
      "Maintain expected rent, accommodation fees and recurring payment schedules.",
  },
  {
    icon: "💳",
    title: "Payment tracking",
    description:
      "Review received, pending, overdue and partially paid amounts.",
  },
  {
    icon: "🧾",
    title: "Receipts & transaction records",
    description:
      "Keep payment references and transaction history accessible to authorised teams.",
  },
  {
    icon: "📈",
    title: "Revenue summaries",
    description:
      "Review financial summaries by property, unit or reporting period.",
  },
  {
    icon: "🔔",
    title: "Collection follow-ups",
    description:
      "Identify upcoming dues and outstanding balances that need attention.",
  },
  {
    icon: "📊",
    title: "Financial reporting",
    description:
      "Bring collection and revenue indicators into portfolio-level reporting views.",
  },
];

/**
 * Six Financial Workflows cards section (#finance) for WEB-009 (/features).
 */
export function WEB009FinancialWorkflows() {
  return (
    <section className="web-009-section web-009-soft" id="finance">
      <div className="web-009-wrap">
        <div className="web-009-center">
          <div className="web-009-kicker">Financial workflows</div>
          <h2>Make payment status easier to understand</h2>
          <p className="web-009-sub">
            Bring recurring charges, payment records and collection visibility
            into a consistent workflow.
          </p>
        </div>

        <div className="web-009-grid3">
          {FINANCIAL_CARDS.map((card) => (
            <article key={card.title} className="web-009-feature">
              <div className="web-009-ico" aria-hidden="true">
                {card.icon}
              </div>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
