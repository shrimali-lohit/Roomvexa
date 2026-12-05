import React from "react";

const NOTIFICATION_CATEGORIES = [
  {
    title: "Product and account emails",
    description:
      "Important account notices, service messages and product information.",
  },
  {
    title: "Maintenance and work-order updates",
    description: "Updates related to assigned or followed work orders.",
  },
  {
    title: "Payment and collection alerts",
    description: "Notifications about payment activity and collection status.",
  },
  {
    title: "Weekly summary",
    description: "A periodic overview of selected workspace activity.",
  },
] as const;

/**
 * Section D: Read-only notification categories (pending notification preferences backend).
 */
export function WEB021NotificationsTab() {
  return (
    <div
      id="web-021-panel-notifications"
      role="tabpanel"
      aria-labelledby="tab-notifications"
    >
      <div className="web-021-sectionhead">
        <h2>Notification preferences</h2>
        <p>Account and workspace notification categories.</p>
      </div>

      <div
        className="web-021-notice web-021-notice-info"
        id="web-021-notifications-status"
        role="status"
      >
        <strong>Notification preferences are pending backend support.</strong>{" "}
        Delivery preferences are read-only and are not currently saved, synced,
        or unsubscribed through this interface.
      </div>

      <div style={{ marginTop: 10 }}>
        {NOTIFICATION_CATEGORIES.map((item) => (
          <div key={item.title} className="web-021-rowitem">
            <div>
              <b>{item.title}</b>
              <p>{item.description}</p>
            </div>
            <span className="web-021-pill">Read-only · Pending</span>
          </div>
        ))}
      </div>
    </div>
  );
}
