import React from "react";
import type { WorkspaceSetupData } from "./WEB019StepBusiness";

const PROPERTY_CATEGORIES = [
  {
    value: "Residential",
    icon: "⌂",
    subtitle: "Apartments and housing",
  },
  {
    value: "PG / Hostel",
    icon: "▤",
    subtitle: "Rooms, beds and residents",
  },
  {
    value: "Student accommodation",
    icon: "▣",
    subtitle: "Student housing operations",
  },
  {
    value: "Vacation rental",
    icon: "⌑",
    subtitle: "Short stays and guest bookings",
  },
  {
    value: "Commercial",
    icon: "▥",
    subtitle: "Buildings, units and leases",
  },
  {
    value: "Mixed portfolio",
    icon: "✦",
    subtitle: "More than one property type",
  },
] as const;

const PROPERTY_COUNTS = [
  "1",
  "2–5",
  "6–10",
  "11–25",
  "26–50",
  "51+",
] as const;

const UNIT_RANGES = [
  "1–25",
  "26–100",
  "101–300",
  "301–1,000",
  "1,001+",
  "Not sure",
] as const;

interface WEB019StepPropertyProps {
  data: WorkspaceSetupData;
  onChange: <K extends keyof WorkspaceSetupData>(
    key: K,
    value: WorkspaceSetupData[K]
  ) => void;
}

/**
 * Step 2: Single-selection property category and portfolio profile for WEB-019 (/workspace-setup).
 */
export function WEB019StepProperty({
  data,
  onChange,
}: WEB019StepPropertyProps) {
  return (
    <div data-step="1">
      <div className="web-019-field web-019-field-full web-019-step2-label-wrap">
        <label id="web-019-property-type-label">
          What type of properties do you manage? *
        </label>
        <span className="web-019-hint">
          Select the primary property category for this workspace.
        </span>
      </div>

      <div
        className="web-019-choices"
        id="web-019-property-choices"
        role="radiogroup"
        aria-labelledby="web-019-property-type-label"
      >
        {PROPERTY_CATEGORIES.map((category) => {
          const isSelected = data.propertyType === category.value;
          return (
            <button
              key={category.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`web-019-choice${isSelected ? " selected" : ""}`}
              data-value={category.value}
              onClick={() => onChange("propertyType", category.value)}
            >
              <span className="web-019-ico" aria-hidden="true">
                {category.icon}
              </span>
              <b>{category.value}</b>
              <small>{category.subtitle}</small>
            </button>
          );
        })}
      </div>

      <div className="web-019-formgrid web-019-step2-selects">
        <div className="web-019-field">
          <label htmlFor="web-019-properties">Number of properties *</label>
          <select
            id="web-019-properties"
            name="properties"
            required
            value={data.propertyCount}
            onChange={(e) => onChange("propertyCount", e.target.value)}
          >
            <option value="">Select range</option>
            {PROPERTY_COUNTS.map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </div>

        <div className="web-019-field">
          <label htmlFor="web-019-units">Approx. total units / beds</label>
          <select
            id="web-019-units"
            name="units"
            value={data.unitsRange}
            onChange={(e) => onChange("unitsRange", e.target.value)}
          >
            <option value="">Select range</option>
            {UNIT_RANGES.map((range) => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </select>
        </div>

        <div className="web-019-field web-019-field-full">
          <label htmlFor="web-019-goal">
            What would you most like to organise?
          </label>
          <textarea
            id="web-019-goal"
            name="goal"
            placeholder="e.g. tenant records, rent collection, maintenance requests..."
            value={data.primaryGoal}
            onChange={(e) => onChange("primaryGoal", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
