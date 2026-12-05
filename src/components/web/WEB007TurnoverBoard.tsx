import React from "react";

const TURNOVER_TASKS = [
  {
    title: "Villa Palm Retreat · Guest departure",
    detail: "Checkout completed · Cleaning assigned",
    hasProgress: true,
  },
  {
    title: "Coastal Escape · Maintenance",
    detail: "Air-conditioning inspection · In progress",
    hasProgress: false,
  },
  {
    title: "Garden Suite · Upcoming arrival",
    detail: "Guest check-in preparation · Due today",
    hasProgress: false,
  },
];

const TURNOVER_BENEFITS = [
  "Create and assign housekeeping tasks",
  "Use checklists for repeatable turnovers",
  "Record maintenance issues and work status",
  "Monitor readiness for upcoming guest arrivals",
];

/**
 * Turnover task board and housekeeping/maintenance coordination section (#capabilities) for WEB-007.
 */
export function WEB007TurnoverBoard() {
  return (
    <section className="web-007-section" id="capabilities">
      <div className="web-007-wrap web-007-split">
        <div className="web-007-preview web-007-preview-flat">
          <div className="web-007-preview-top">
            <span>Turnover task board</span>
            <span className="web-007-live">● Example workflow</span>
          </div>

          {TURNOVER_TASKS.map((task) => (
            <div key={task.title} className="web-007-feature web-007-task-card">
              <b className="web-007-task-title">{task.title}</b>
              <p className="web-007-task-note">{task.detail}</p>
              {task.hasProgress ? (
                <div className="web-007-progress-track">
                  <div className="web-007-progress-fill" />
                </div>
              ) : null}
            </div>
          ))}
        </div>

        <div>
          <div className="web-007-kicker">Operations beyond the booking</div>
          <h2>Prepare properties for the next arrival.</h2>
          <p className="web-007-sub">
            Make the work between check-out and check-in more visible.
            Coordinate people, tasks and property readiness from a common
            operational view.
          </p>
          <div className="web-007-checks">
            {TURNOVER_BENEFITS.map((item) => (
              <div key={item} className="web-007-check">
                <span className="web-007-tick" aria-hidden="true">
                  ✓
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
