import React from "react";

export interface WorkspaceSetupData {
  businessName: string;
  ownerName: string;
  businessEmail: string;
  contactNumber: string;
  country: string;
  timezone: string;
  propertyType: string;
  propertyCount: string;
  unitsRange: string;
  primaryGoal: string;
}

const COUNTRY_OPTIONS = [
  "India",
  "United States",
  "United Kingdom",
  "United Arab Emirates",
  "Other",
] as const;

const TIMEZONE_OPTIONS = [
  "Asia/Kolkata (IST)",
  "UTC",
  "America/New_York",
  "Europe/London",
  "Asia/Dubai",
  "Other / configure later",
] as const;

interface WEB019StepBusinessProps {
  data: WorkspaceSetupData;
  onChange: <K extends keyof WorkspaceSetupData>(
    key: K,
    value: WorkspaceSetupData[K]
  ) => void;
}

/**
 * Step 1: Business details fields for WEB-019 (/workspace-setup).
 */
export function WEB019StepBusiness({
  data,
  onChange,
}: WEB019StepBusinessProps) {
  return (
    <div className="web-019-formgrid" data-step="0">
      <div className="web-019-field">
        <label htmlFor="web-019-business">Business / workspace name *</label>
        <input
          id="web-019-business"
          name="business"
          type="text"
          required
          placeholder="e.g. Sunrise Properties"
          value={data.businessName}
          onChange={(e) => onChange("businessName", e.target.value)}
        />
      </div>

      <div className="web-019-field">
        <label htmlFor="web-019-owner">Your name *</label>
        <input
          id="web-019-owner"
          name="owner"
          type="text"
          required
          placeholder="Your full name"
          value={data.ownerName}
          onChange={(e) => onChange("ownerName", e.target.value)}
        />
      </div>

      <div className="web-019-field">
        <label htmlFor="web-019-email">Business email *</label>
        <input
          id="web-019-email"
          name="email"
          type="email"
          required
          placeholder="you@company.com"
          value={data.businessEmail}
          onChange={(e) => onChange("businessEmail", e.target.value)}
        />
      </div>

      <div className="web-019-field">
        <label htmlFor="web-019-phone">Contact number</label>
        <input
          id="web-019-phone"
          name="phone"
          type="tel"
          placeholder="+91 00000 00000"
          value={data.contactNumber}
          onChange={(e) => onChange("contactNumber", e.target.value)}
        />
      </div>

      <div className="web-019-field">
        <label htmlFor="web-019-country">Country *</label>
        <select
          id="web-019-country"
          name="country"
          required
          value={data.country}
          onChange={(e) => onChange("country", e.target.value)}
        >
          <option value="">Select country</option>
          {COUNTRY_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="web-019-field">
        <label htmlFor="web-019-timezone">Time zone *</label>
        <select
          id="web-019-timezone"
          name="timezone"
          required
          value={data.timezone}
          onChange={(e) => onChange("timezone", e.target.value)}
        >
          <option value="">Select time zone</option>
          {TIMEZONE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
