import React from "react";

const CAPABILITIES = [
  {
    icon: "📩",
    title: "Application pipeline",
    description:
      "Capture enquiries, review applications and track each applicant through clear stages.",
  },
  {
    icon: "🛏️",
    title: "Room & bed allocation",
    description:
      "View room availability, assign beds and manage occupancy across residences.",
  },
  {
    icon: "🧑‍🎓",
    title: "Student profiles",
    description:
      "Keep student details, emergency contacts, documents and stay information together.",
  },
  {
    icon: "💳",
    title: "Accommodation fees",
    description:
      "Track fee schedules, payment status, balances and upcoming collection follow-ups.",
  },
  {
    icon: "🛠️",
    title: "Resident services",
    description:
      "Organise maintenance requests, complaints and service tasks with clear ownership.",
  },
  {
    icon: "📊",
    title: "Portfolio reporting",
    description:
      "Understand occupancy, availability, applications and collection performance across sites.",
  },
];

/**
 * Six student journey capability cards section for WEB-006 (/student-accommodation).
 */
export function WEB006JourneyCapabilities() {
  return (
    <section className="web-006-section">
      <div className="web-006-wrap">
        <div className="web-006-center">
          <div className="web-006-kicker">One view of the student journey</div>
          <h2>From first enquiry to move-out</h2>
          <p className="web-006-sub">
            Keep each stage organised, visible and connected—without juggling
            disconnected spreadsheets and follow-ups.
          </p>
        </div>

        <div className="web-006-grid3">
          {CAPABILITIES.map((card) => (
            <article key={card.title} className="web-006-feature">
              <div className="web-006-ico" aria-hidden="true">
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
