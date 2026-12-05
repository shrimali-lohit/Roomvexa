import React from "react";

interface AddonItem {
  icon: string;
  title: string;
  description: string;
}

const ADDON_ITEMS: AddonItem[] = [
  {
    icon: "💬",
    title: "Messaging & notifications",
    description:
      "Discuss resident, tenant and team notification channels and automation requirements.",
  },
  {
    icon: "🤖",
    title: "AI-assisted workflows",
    description:
      "Explore where AI assistance may support operational tasks and information discovery.",
  },
  {
    icon: "🔗",
    title: "Third-party integrations",
    description:
      "Scope required payment, communication, accounting or channel integrations.",
  },
  {
    icon: "📊",
    title: "Advanced reporting",
    description:
      "Discuss custom KPIs, reporting views and portfolio-level analysis needs.",
  },
  {
    icon: "👥",
    title: "Additional users & roles",
    description:
      "Plan access for property managers, finance teams, maintenance staff and operators.",
  },
  {
    icon: "🎯",
    title: "Onboarding & configuration",
    description:
      "Align data setup, workflows and team onboarding to your operating model.",
  },
];

/**
 * Six optional add-on modules and services grid for WEB-010 (/plans).
 */
export function WEB010Addons() {
  return (
    <section className="web-010-section" id="addons">
      <div className="web-010-wrap">
        <div className="web-010-center">
          <div className="web-010-kicker">Extend your workspace</div>
          <h2>Add capabilities as your operation needs them</h2>
          <p className="web-010-sub">
            Optional modules and services can be scoped around your property
            type and operating model.
          </p>
        </div>

        <div className="web-010-addons">
          {ADDON_ITEMS.map((item) => (
            <article key={item.title} className="web-010-addon">
              <div className="web-010-ico" aria-hidden="true">
                {item.icon}
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
