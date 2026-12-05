import React from "react";

const TEAM_BENEFITS = [
  "Record maintenance issues and work orders",
  "Assign work and monitor progress",
  "Use checklists for repeatable processes",
  "Keep service history connected to properties",
];

const EXAMPLE_TASKS = [
  {
    icon: "🔧",
    title: "Plumbing inspection · Unit 204",
    meta: "Assigned to maintenance team",
    status: "In progress",
  },
  {
    icon: "🧹",
    title: "Turnover cleaning · Villa 08",
    meta: "Due before next arrival",
    status: "Scheduled",
  },
  {
    icon: "⚡",
    title: "Electrical check · Block B",
    meta: "Priority: normal",
    status: "Open",
  },
];

/**
 * Maintenance & Team Coordination task board section (#teams) for WEB-009 (/features).
 */
export function WEB009TeamCoordination() {
  return (
    <section className="web-009-section" id="teams">
      <div className="web-009-wrap web-009-split">
        <div>
          <div className="web-009-kicker">Maintenance &amp; team coordination</div>
          <h2>Give every operational task a clear next step.</h2>
          <p className="web-009-sub">
            Coordinate property issues and recurring work with visibility into
            assignment, status and completion.
          </p>
          <div className="web-009-checks">
            {TEAM_BENEFITS.map((item) => (
              <div key={item} className="web-009-check">
                <span className="web-009-tick" aria-hidden="true">
                  ✓
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="web-009-mock">
          <div className="web-009-mockhead">
            <span>Operations task board</span>
            <span className="web-009-pill">Example tasks</span>
          </div>

          {EXAMPLE_TASKS.map((task) => (
            <div key={task.title} className="web-009-task">
              <div className="web-009-sq" aria-hidden="true">
                {task.icon}
              </div>
              <div>
                <b>{task.title}</b>
                <small>{task.meta}</small>
              </div>
              <span className="web-009-status">{task.status}</span>
            </div>
          ))}

          <div className="web-009-disclaimer">
            Illustrative tasks for interface demonstration.
          </div>
        </div>
      </div>
    </section>
  );
}
