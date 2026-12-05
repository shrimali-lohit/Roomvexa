import React from "react";

const WORKFLOW_ITEMS = [
  {
    icon: "🏢",
    title: "Set Up Rooms",
    subtitle: "Buildings, rooms & beds",
  },
  {
    icon: "♙",
    title: "Onboard Residents",
    subtitle: "Profiles & allocation",
  },
  {
    icon: "₹",
    title: "Track Collections",
    subtitle: "Rent, dues & deposits",
  },
  {
    icon: "🛠",
    title: "Run Daily Operations",
    subtitle: "Mess, service & upkeep",
  },
];

/**
 * Four-step How It Works workflow section for WEB-005 (/pg-hostel).
 */
export function WEB005Workflow() {
  return (
    <section className="web-005-section" id="workflow">
      <div className="web-005-wrap">
        <div className="web-005-head">
          <span className="web-005-tag">HOW IT WORKS</span>
          <h2>
            A practical workflow for{" "}
            <span className="web-005-grad">hostel teams.</span>
          </h2>
          <p>
            Structure everyday activities from the first enquiry through
            move-out.
          </p>
        </div>

        <div className="web-005-flow">
          {WORKFLOW_ITEMS.map((item) => (
            <div key={item.title} className="web-005-flowitem">
              <span className="web-005-ico" aria-hidden="true">
                {item.icon}
              </span>
              <b>{item.title}</b>
              <small>{item.subtitle}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
