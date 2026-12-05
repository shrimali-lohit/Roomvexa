import React from "react";

interface IntegrationCategory {
  icon: string;
  title: string;
  description: string;
  meta: string;
}

const INTEGRATION_CATEGORIES: IntegrationCategory[] = [
  {
    icon: "💳",
    title: "Payment gateways",
    description:
      "Online payment collection, transaction references, payment status and reconciliation workflows.",
    meta: "Examples to assess: Razorpay and other regional gateways",
  },
  {
    icon: "📨",
    title: "Communication providers",
    description:
      "Email, SMS and messaging services for operational updates and customer communication.",
    meta: "Examples to assess: WhatsApp Business and email providers",
  },
  {
    icon: "🧮",
    title: "Accounting & finance",
    description:
      "Explore data exchange for accounting records, invoices, expenses and financial reporting.",
    meta: "Provider compatibility to be confirmed",
  },
  {
    icon: "🌐",
    title: "Booking & channel platforms",
    description:
      "For vacation rentals, assess reservation imports, calendar synchronisation and channel workflows.",
    meta: "OTA / channel connections require technical validation",
  },
  {
    icon: "📊",
    title: "Analytics & tracking",
    description:
      "Discuss website analytics, campaign tracking and business intelligence data requirements.",
    meta: "Examples to assess: Google Analytics and BI tools",
  },
  {
    icon: "🔗",
    title: "APIs & webhooks",
    description:
      "Evaluate secure data exchange with internal applications and external business systems.",
    meta: "Scope: endpoints, events, authentication and limits",
  },
];

/**
 * Six integration category cards and transparency notice for WEB-011 (/integrations#integrations).
 */
export function WEB011IntegrationCategories() {
  return (
    <section
      className="web-011-section web-011-section-soft"
      id="integrations"
    >
      <div className="web-011-wrap">
        <div className="web-011-center">
          <div className="web-011-kicker">Integration categories</div>
          <h2>Bring your existing systems into the conversation</h2>
          <p className="web-011-sub">
            Tell us which providers and systems your team relies on. We’ll
            validate current support and assess the right connection approach.
          </p>
        </div>

        <div className="web-011-grid3">
          {INTEGRATION_CATEGORIES.map((category) => (
            <article key={category.title} className="web-011-card">
              <div className="web-011-ico" aria-hidden="true">
                {category.icon}
              </div>
              <h3>{category.title}</h3>
              <p>{category.description}</p>
              <div className="web-011-meta">{category.meta}</div>
            </article>
          ))}
        </div>

        <div className="web-011-notice">
          <b>Integration transparency:</b> The providers above are examples for
          discovery and evaluation. They are not represented as live, certified
          or production-ready Roomvexa integrations. Confirm current availability,
          direction of data flow, plan eligibility and any third-party fees
          before making commitments.
        </div>
      </div>
    </section>
  );
}
