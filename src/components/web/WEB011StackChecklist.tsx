import React from "react";

interface ChecklistItem {
  icon: string;
  title: string;
  subtitle: string;
  step: string;
}

const STACK_CHECKS: string[] = [
  "Identify the workflow and business outcome",
  "Validate provider APIs and technical access",
  "Define data flow, permissions and error handling",
  "Confirm testing, rollout and ongoing ownership",
];

const PLANNING_CHECKLIST: ChecklistItem[] = [
  {
    icon: "🎯",
    title: "Business use case",
    subtitle: "What should the connection achieve?",
    step: "01",
  },
  {
    icon: "🔍",
    title: "Provider validation",
    subtitle: "API access, limits and compatibility",
    step: "02",
  },
  {
    icon: "🔐",
    title: "Security & data mapping",
    subtitle: "Permissions, events and data ownership",
    step: "03",
  },
  {
    icon: "🧪",
    title: "Test & rollout",
    subtitle: "Acceptance criteria and monitoring",
    step: "04",
  },
];

/**
 * Split section featuring selection principles and example planning checklist (WEB-011).
 */
export function WEB011StackChecklist() {
  return (
    <section className="web-011-section">
      <div className="web-011-wrap web-011-split">
        <div>
          <div className="web-011-kicker">Designed around your stack</div>
          <h2>Choose the right connection—not just another logo.</h2>
          <p className="web-011-sub">
            Every integration should solve a clear operational problem. We start
            with the business workflow, validate the provider and agree on data
            ownership and support expectations.
          </p>
          <div className="web-011-checks">
            {STACK_CHECKS.map((item) => (
              <div key={item} className="web-011-check">
                <span className="web-011-tick" aria-hidden="true">
                  ✓
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="web-011-flow">
          <div className="web-011-flowhead">
            <span>Integration planning checklist</span>
            <span className="web-011-pill">Example</span>
          </div>
          {PLANNING_CHECKLIST.map((item) => (
            <div key={item.step} className="web-011-flowitem">
              <div className="web-011-flowicon" aria-hidden="true">
                {item.icon}
              </div>
              <div>
                <b>{item.title}</b>
                <small>{item.subtitle}</small>
              </div>
              <span className="web-011-arrow">{item.step}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
