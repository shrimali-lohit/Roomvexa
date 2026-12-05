import React from "react";

interface InfoPoint {
  title: string;
  description: string;
}

const INFO_ITEMS: InfoPoint[] = [
  {
    title: "Product walkthrough",
    description:
      "Explore relevant workflows and product areas during a guided demo.",
  },
  {
    title: "Implementation discussion",
    description:
      "Discuss your property types, operating model and rollout considerations.",
  },
  {
    title: "General enquiries",
    description:
      "Use the enquiry form and our team can follow up through your preferred channel.",
  },
];

/**
 * Sticky dark contact information sidebar for WEB-013 (/contact).
 */
export function WEB013InfoPanel() {
  return (
    <aside className="web-013-info">
      <div className="web-013-eyebrow web-013-eyebrow-info">
        Talk to our team
      </div>
      <h2>Start with a conversation.</h2>
      <p>
        Share your requirements and areas where you&apos;d like to improve
        visibility, coordination or day-to-day property management.
      </p>

      {INFO_ITEMS.map((item) => (
        <div key={item.title} className="web-013-contactitem">
          <b>{item.title}</b>
          <span>{item.description}</span>
        </div>
      ))}

      <div className="web-013-infofoot">
        Contact details and response-time commitments can be added here once the
        official business contact channels are confirmed.
      </div>
    </aside>
  );
}
