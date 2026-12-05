import React from "react";

export interface WorkspaceReadySummary {
  workspaceName: string;
  owner: string;
  email: string;
  country: string;
  property: string;
  properties: string;
  timezone: string;
}

interface WEB020SummaryCardProps {
  summary: WorkspaceReadySummary;
}

/**
 * Standalone workspace setup summary card for WEB-020 (/workspace-ready).
 * Renders sanitized values using plain React text interpolation only.
 */
export function WEB020SummaryCard({ summary }: WEB020SummaryCardProps) {
  const details: { id: string; label: string; value: string }[] = [
    { id: "web-020-owner", label: "Workspace owner", value: summary.owner },
    { id: "web-020-email", label: "Business email", value: summary.email },
    { id: "web-020-country", label: "Country", value: summary.country },
    { id: "web-020-property", label: "Property type", value: summary.property },
    { id: "web-020-properties", label: "Properties", value: summary.properties },
    { id: "web-020-timezone", label: "Time zone", value: summary.timezone },
  ];

  return (
    <section className="web-020-workspace">
      <div className="web-020-wshead">
        <div>
          <h2 id="web-020-workspace-name">{summary.workspaceName}</h2>
          <p>Workspace setup summary</p>
        </div>
        <span className="web-020-status">
          <i aria-hidden="true" /> Setup reviewed
        </span>
      </div>

      <div className="web-020-details">
        {details.map((item) => (
          <div key={item.id} className="web-020-detail">
            <small>{item.label}</small>
            <b id={item.id}>{item.value}</b>
          </div>
        ))}
      </div>
    </section>
  );
}
