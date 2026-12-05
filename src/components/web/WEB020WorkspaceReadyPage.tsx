import React from "react";
import Link from "next/link";
import "./web-020.css";
import { WEB020Header } from "./WEB020Header";
import {
  WEB020SummaryCard,
  type WorkspaceReadySummary,
} from "./WEB020SummaryCard";
import { WEB020NextSteps } from "./WEB020NextSteps";

export const DEFAULT_WORKSPACE_READY_SUMMARY: WorkspaceReadySummary = {
  workspaceName: "Your workspace",
  owner: "Not provided",
  email: "Not provided",
  country: "Not selected",
  property: "Not selected",
  properties: "Not selected",
  timezone: "Not selected",
};

interface WEB020WorkspaceReadyPageProps {
  summary?: WorkspaceReadySummary;
}

/**
 * Standalone public prototype for WEB-020 Workspace Ready (/workspace-ready).
 * Option C: completely isolated from Supabase and production /onboarding.
 */
export function WEB020WorkspaceReadyPage({
  summary = DEFAULT_WORKSPACE_READY_SUMMARY,
}: WEB020WorkspaceReadyPageProps) {
  return (
    <div className="web-020-root">
      <WEB020Header />

      <main className="web-020-main">
        <section className="web-020-hero">
          <div className="web-020-check" aria-hidden="true">
            ✓
          </div>
          <div className="web-020-eyebrow">Setup complete · Demo state</div>
          <h1>Your workspace is ready to take shape.</h1>
          <p>
            Your setup details have been reviewed in this prototype. Next, add
            your properties and invite the people who help run your operations.
          </p>
        </section>

        <WEB020SummaryCard summary={summary} />

        <WEB020NextSteps />

        <div className="web-020-actions">
          <Link
            className="web-020-btn web-020-btn-primary"
            id="web-020-dashboard-btn"
            href="/roomvexa/owner"
          >
            Go to workspace dashboard ↗
          </Link>
          <Link
            className="web-020-btn"
            id="web-020-guide-btn"
            href="/help-centre"
          >
            View setup guide
          </Link>
        </div>

        <p className="web-020-note">
          This is a standalone success-page prototype. It does not read the
          previous onboarding form, create a workspace, or navigate to a live
          dashboard.
        </p>
      </main>

      <footer className="web-020-footer">
        © 2026 Roomvexa. All rights reserved. · Workspace setup success prototype
      </footer>
    </div>
  );
}
