import React from "react";
import type { WorkspaceSetupData } from "./WEB019StepBusiness";

interface WEB019StepReviewProps {
  data: WorkspaceSetupData;
  completed: boolean;
}

/**
 * Step 3: Safe escaped plain-text review summary and prototype completion notice for WEB-019.
 */
export function WEB019StepReview({ data, completed }: WEB019StepReviewProps) {
  const reviewItems: { label: string; value: string }[] = [
    { label: "Business / workspace name", value: data.businessName.trim() },
    { label: "Contact name", value: data.ownerName.trim() },
    { label: "Business email", value: data.businessEmail.trim() },
    {
      label: "Contact number",
      value: data.contactNumber.trim() || "Not provided",
    },
    { label: "Country", value: data.country.trim() },
    { label: "Time zone", value: data.timezone.trim() },
    { label: "Property type", value: data.propertyType.trim() },
    { label: "Number of properties", value: data.propertyCount.trim() },
    {
      label: "Approximate units / beds",
      value: data.unitsRange.trim() || "Not provided",
    },
    {
      label: "Primary operational goal",
      value: data.primaryGoal.trim() || "Not provided",
    },
  ];

  return (
    <div data-step="2">
      <div className="web-019-review" id="web-019-review">
        {reviewItems.map((item) => (
          <div key={item.label} className="web-019-reviewbox">
            <small>{item.label}</small>
            <b>{item.value}</b>
          </div>
        ))}
      </div>

      {completed ? (
        <div
          className="web-019-msg web-019-success"
          id="web-019-finish-msg"
          role="status"
          aria-live="polite"
        >
          Your workspace setup has passed the prototype checks. No workspace has
          been created or saved.
        </div>
      ) : null}
    </div>
  );
}
