import React from "react";

interface AddonCapability {
  icon: string;
  title: string;
  description: string;
  meta: string;
}

const ADDON_CAPABILITIES: AddonCapability[] = [
  {
    icon: "💬",
    title: "Messaging & notifications",
    description:
      "Explore email, SMS and business messaging workflows for reminders, updates and team communication.",
    meta: "Scope: channels, templates, volume and automation rules",
  },
  {
    icon: "🤖",
    title: "AI-assisted operations",
    description:
      "Explore AI assistance for finding information, summarising operational activity and supporting routine workflows.",
    meta: "Scope: use cases, permissions, safeguards and usage",
  },
  {
    icon: "📈",
    title: "Advanced analytics",
    description:
      "Extend reporting with additional KPIs, custom views and portfolio-level analysis requirements.",
    meta: "Scope: metrics, data sources and report cadence",
  },
  {
    icon: "👥",
    title: "Additional users & roles",
    description:
      "Plan access for property managers, finance teams, maintenance staff and other operating roles.",
    meta: "Scope: user count, role matrix and access policy",
  },
  {
    icon: "🧾",
    title: "Document & data services",
    description:
      "Discuss document storage, data import, migration and operational record requirements.",
    meta: "Scope: formats, volume, retention and migration",
  },
  {
    icon: "🎯",
    title: "Onboarding & configuration",
    description:
      "Align property setup, workflow configuration and team onboarding to your operating model.",
    meta: "Scope: properties, teams, training and rollout",
  },
];

/**
 * Six optional add-on capability cards for WEB-011 (/integrations#addons).
 */
export function WEB011AddonsGrid() {
  return (
    <section className="web-011-section" id="addons">
      <div className="web-011-wrap">
        <div className="web-011-center">
          <div className="web-011-kicker">Optional capabilities</div>
          <h2>Extend your platform around your workflow</h2>
          <p className="web-011-sub">
            Choose additional services and capabilities based on the way your
            team manages properties and residents.
          </p>
        </div>

        <div className="web-011-grid3">
          {ADDON_CAPABILITIES.map((card) => (
            <article key={card.title} className="web-011-card">
              <div className="web-011-ico" aria-hidden="true">
                {card.icon}
              </div>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
              <div className="web-011-meta">{card.meta}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
