import React, { Suspense } from "react";
import type { Metadata } from "next";
import {
  DEFAULT_WORKSPACE_READY_SUMMARY,
  WEB020WorkspaceReadyPage,
} from "@/components/web/WEB020WorkspaceReadyPage";
import type { WorkspaceReadySummary } from "@/components/web/WEB020SummaryCard";

export const metadata: Metadata = {
  title: "Roomvexa | Workspace Ready",
  description:
    "Preview the Roomvexa workspace setup completion and recommended next steps.",
};

const MAX_PREVIEW_FIELD_LENGTH = 100;

function sanitizePreviewValue(
  raw: string | string[] | undefined,
  fallback: string
): string {
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (typeof first !== "string") return fallback;
  const cleaned = first
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, MAX_PREVIEW_FIELD_LENGTH);
}

interface WorkspaceReadyPageProps {
  searchParams: Promise<{
    workspace?: string | string[];
    owner?: string | string[];
    email?: string | string[];
    country?: string | string[];
    property?: string | string[];
    properties?: string | string[];
    timezone?: string | string[];
  }>;
}

async function WorkspaceReadyContent({
  searchParams,
}: WorkspaceReadyPageProps) {
  const resolved = await searchParams;
  const summary: WorkspaceReadySummary = {
    workspaceName: sanitizePreviewValue(
      resolved.workspace,
      DEFAULT_WORKSPACE_READY_SUMMARY.workspaceName
    ),
    owner: sanitizePreviewValue(
      resolved.owner,
      DEFAULT_WORKSPACE_READY_SUMMARY.owner
    ),
    email: sanitizePreviewValue(
      resolved.email,
      DEFAULT_WORKSPACE_READY_SUMMARY.email
    ),
    country: sanitizePreviewValue(
      resolved.country,
      DEFAULT_WORKSPACE_READY_SUMMARY.country
    ),
    property: sanitizePreviewValue(
      resolved.property,
      DEFAULT_WORKSPACE_READY_SUMMARY.property
    ),
    properties: sanitizePreviewValue(
      resolved.properties,
      DEFAULT_WORKSPACE_READY_SUMMARY.properties
    ),
    timezone: sanitizePreviewValue(
      resolved.timezone,
      DEFAULT_WORKSPACE_READY_SUMMARY.timezone
    ),
  };

  return <WEB020WorkspaceReadyPage summary={summary} />;
}

export default function WorkspaceReadyPage({
  searchParams,
}: WorkspaceReadyPageProps) {
  return (
    <Suspense fallback={<WEB020WorkspaceReadyPage />}>
      <WorkspaceReadyContent searchParams={searchParams} />
    </Suspense>
  );
}
