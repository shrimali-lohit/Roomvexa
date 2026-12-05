import React from "react";

/**
 * Section B: Read-only personal preferences (pending user-preference persistence backend).
 */
export function WEB021PreferencesTab() {
  return (
    <div
      id="web-021-panel-preferences"
      role="tabpanel"
      aria-labelledby="tab-preferences"
    >
      <div className="web-021-sectionhead">
        <h2>Preferences</h2>
        <p>Personal language, time zone and display format overview.</p>
      </div>

      <div
        className="web-021-notice web-021-notice-info"
        id="web-021-preferences-status"
        role="status"
      >
        <strong>Personal preferences are pending backend support.</strong> These
        preferences are read-only and are not currently saved or synced across
        your account.
      </div>

      <div className="web-021-formgrid" style={{ marginTop: 18 }}>
        <div className="web-021-field">
          <label htmlFor="web-021-language">Language</label>
          <select id="web-021-language" defaultValue="English" disabled>
            <option>English</option>
            <option>Hindi</option>
            <option>French</option>
          </select>
        </div>

        <div className="web-021-field">
          <label htmlFor="web-021-timezone">Time zone</label>
          <select
            id="web-021-timezone"
            defaultValue="Asia/Kolkata (IST)"
            disabled
          >
            <option>Asia/Kolkata (IST)</option>
            <option>UTC</option>
            <option>Europe/London</option>
            <option>America/New_York</option>
            <option>Asia/Dubai</option>
          </select>
        </div>

        <div className="web-021-field">
          <label htmlFor="web-021-dateformat">Date format</label>
          <select id="web-021-dateformat" defaultValue="DD/MM/YYYY" disabled>
            <option>DD/MM/YYYY</option>
            <option>MM/DD/YYYY</option>
            <option>YYYY-MM-DD</option>
          </select>
        </div>

        <div className="web-021-field">
          <label htmlFor="web-021-currency">Preferred currency</label>
          <select
            id="web-021-currency"
            defaultValue="INR — Indian Rupee"
            disabled
          >
            <option>INR — Indian Rupee</option>
            <option>USD — US Dollar</option>
            <option>EUR — Euro</option>
            <option>GBP — Pound Sterling</option>
            <option>AED — UAE Dirham</option>
          </select>
        </div>
      </div>
    </div>
  );
}
