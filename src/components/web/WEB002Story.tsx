import React from "react";

const STORY_PILLS = [
  "Properties",
  "People",
  "Payments",
  "Operations",
  "Insights",
];

/**
 * Our Story section for WEB-002 (/about).
 */
export function WEB002Story() {
  return (
    <section className="web-002-section" id="story">
      <div className="web-002-wrap web-002-story">
        <div>
          <span className="web-002-tag">OUR STORY</span>
          <h2>
            Property operations deserve{" "}
            <span className="web-002-grad">one clear view.</span>
          </h2>
          <p>
            Managing properties involves many moving parts: spaces, residents,
            guests, payments, maintenance, teams and records. When these
            activities are spread across disconnected tools, it becomes harder
            to see what needs attention.
          </p>
          <p>
            Roomvexa is being developed around a simple idea: give property
            businesses a shared digital workspace that helps them organize
            operations and make better-informed decisions.
          </p>
        </div>

        <div className="web-002-storybox">
          <div className="web-002-inner">
            <h3>From fragmented tasks to connected work</h3>
            <p>
              One shared view of the property lifecycle — from setup and
              occupancy to service, finance and reporting.
            </p>
            <div className="web-002-pills">
              {STORY_PILLS.map((pill) => (
                <span key={pill} className="web-002-pill">
                  {pill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
