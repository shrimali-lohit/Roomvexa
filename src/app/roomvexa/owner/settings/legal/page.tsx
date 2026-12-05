"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Eye,
  FileCheck2,
  History,
  Lock,
  Pencil,
  ShieldCheck,
} from "lucide-react";
import { useLegalContext } from "@/context/legal-context";
import type {
  LegalBusinessConfig,
  LegalDocument,
  LegalDocumentId,
} from "@/types/legal";
import { cn } from "@/lib/utils";
import {
  RvBadge,
  RvButton,
  RvDrawer,
  RvInput,
} from "@/components/roomvexa/ui";

type LegalTab = "documents" | "checklist" | "history" | "admin";

export default function RoomvexaLegalCenterPage() {
  const {
    documents,
    businessConfig,
    checklist,
    acceptances,
    canAdminEdit,
    updateDocument,
    togglePublishStatus,
    updateBusinessConfig,
    toggleChecklistItem,
  } = useLegalContext();

  const [activeTab, setActiveTab] = useState<LegalTab>("documents");
  const [editingDoc, setEditingDoc] = useState<LegalDocument | null>(null);
  const [draftVersion, setDraftVersion] = useState("");
  const [draftEffective, setDraftEffective] = useState("");
  const [draftSummary, setDraftSummary] = useState("");
  const [draftDesc, setDraftDesc] = useState("");

  const [configDraft, setConfigDraft] =
    useState<LegalBusinessConfig>(businessConfig);
  const [feedback, setFeedback] = useState<string | null>(null);

  const openEditDrawer = (doc: LegalDocument) => {
    setEditingDoc(doc);
    setDraftVersion(doc.version);
    setDraftEffective(doc.effectiveDate);
    setDraftDesc(doc.shortDescription);
    setDraftSummary("");
    setFeedback(null);
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;
    const res = updateDocument(editingDoc.id as LegalDocumentId, {
      version: draftVersion,
      effectiveDate: draftEffective,
      shortDescription: draftDesc,
      changeSummary: draftSummary,
    });
    if (!res.ok) {
      setFeedback(res.error ?? "Unable to update document.");
      return;
    }
    setEditingDoc(null);
    setFeedback(`Updated ${editingDoc.title} (${draftVersion}).`);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateBusinessConfig(configDraft);
    setFeedback(
      res.ok
        ? "Legal business configuration saved."
        : res.error ?? "Unable to save configuration."
    );
  };

  const publishedCount = documents.filter(
    (d) => d.status === "Published"
  ).length;
  const completedChecks = checklist.filter((c) => c.checked).length;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs sm:p-5 space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/roomvexa/owner/settings"
              aria-label="Back to Settings"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div className="min-w-0">
              <h1 className="truncate text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                Legal &amp; Compliance
              </h1>
              <p className="truncate text-xs text-slate-500">
                {publishedCount}/{documents.length} published &middot;{" "}
                {completedChecks}/{checklist.length} security checks verified
              </p>
            </div>
          </div>
          <RvBadge tone="warning">Draft Templates</RvBadge>
        </div>

        {/* Legal Review Disclaimer */}
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p>
            All legal documents are <strong>drafts</strong> requiring formal
            review by a qualified Indian lawyer before public launch. Displaying
            these policies does not constitute legal certification.
          </p>
        </div>

        {feedback && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-xs text-[#1E293B]">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Legal & Compliance sections"
          className="flex flex-wrap gap-1.5"
        >
          {(
            [
              { id: "documents", label: "Documents (8)" },
              { id: "checklist", label: "Security Checklist" },
              { id: "history", label: "Consent & Versions" },
              { id: "admin", label: "Admin Config" },
            ] as { id: LegalTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => {
                if (tab.id === "admin") setConfigDraft(businessConfig);
                setActiveTab(tab.id);
              }}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                activeTab === tab.id
                  ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: 8 DOCUMENT CARDS */}
        {activeTab === "documents" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-sm font-bold text-slate-900 leading-snug">
                      {doc.title}
                    </h2>
                    <RvBadge
                      tone={doc.status === "Published" ? "blue" : "warning"}
                    >
                      {doc.status}
                    </RvBadge>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {doc.shortDescription}
                  </p>
                  <div className="pt-1 text-[11px] text-slate-500 space-y-0.5">
                    <p>
                      Version:{" "}
                      <strong className="text-slate-800">{doc.version}</strong>{" "}
                      &middot; Updated: {doc.lastUpdated}
                    </p>
                    <p>Effective: {doc.effectiveDate}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
                  <Link
                    href={`/roomvexa/owner/settings/legal/${doc.id}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#1D4ED8] px-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </Link>

                  {canAdminEdit ? (
                    <>
                      <RvButton
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openEditDrawer(doc)}
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </RvButton>
                      <RvButton
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const res = togglePublishStatus(doc.id);
                          if (!res.ok && res.error) setFeedback(res.error);
                        }}
                      >
                        {doc.status === "Published" ? "Unpublish" : "Publish"}
                      </RvButton>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Lock className="h-3 w-3" />
                      Admin only
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: SECURITY CHECKLIST */}
        {activeTab === "checklist" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
                Pre-Launch Security Checklist ({completedChecks}/
                {checklist.length})
              </span>
              {!canAdminEdit && (
                <span className="text-slate-500">Read-only (Admin required)</span>
              )}
            </div>

            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
              {checklist.map((item) => (
                <label
                  key={item.id}
                  className={cn(
                    "flex items-start gap-3 p-3.5 text-xs",
                    canAdminEdit ? "cursor-pointer hover:bg-slate-50" : ""
                  )}
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    disabled={!canAdminEdit}
                    onChange={() => {
                      const res = toggleChecklistItem(item.id);
                      if (!res.ok && res.error) setFeedback(res.error);
                    }}
                    className="mt-0.5 h-4 w-4 accent-[#1D4ED8]"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p
                      className={cn(
                        "font-semibold",
                        item.checked ? "text-slate-900" : "text-slate-700"
                      )}
                    >
                      {item.label}
                    </p>
                    <p className="text-[11px] text-slate-500">{item.notes}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: CONSENT & VERSION HISTORY */}
        {activeTab === "history" && (
          <div className="space-y-4 text-xs">
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                <FileCheck2 className="h-4 w-4 text-[#1D4ED8]" />
                Consent &amp; Acceptance Records ({acceptances.length})
              </p>
              {acceptances.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-500">
                  No acceptance records logged in this browser session yet.
                  Completing Owner Sign-up logs Terms &amp; Privacy acceptances
                  automatically.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {acceptances.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex flex-col gap-1 p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {acc.documentTitle} (v{acc.documentVersion})
                        </p>
                        <p className="text-slate-500">
                          {acc.accountContext} &middot; {acc.consentType}
                        </p>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {new Date(acc.acceptedAt).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                <History className="h-4 w-4 text-[#1D4ED8]" />
                Document Version History
              </p>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {documents.flatMap((doc) =>
                  doc.versionHistory.map((ver, idx) => (
                    <div
                      key={`${doc.id}-${ver.version}-${idx}`}
                      className="flex items-start justify-between gap-2 p-3"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {doc.title} &mdash; {ver.version}
                        </p>
                        <p className="text-slate-500">{ver.summary}</p>
                      </div>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {ver.updatedAt}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ADMIN LEGAL SETTINGS */}
        {activeTab === "admin" && (
          <form className="space-y-3 text-xs" onSubmit={handleSaveConfig}>
            {!canAdminEdit && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
                Only organization Owners or Admins can edit legal entity
                settings.
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">
                  Legal Business Name
                </label>
                <RvInput
                  value={configDraft.legalBusinessName}
                  disabled={!canAdminEdit}
                  onChange={(e) =>
                    setConfigDraft({
                      ...configDraft,
                      legalBusinessName: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">
                  Governing Jurisdiction
                </label>
                <RvInput
                  value={configDraft.governingJurisdiction}
                  disabled={!canAdminEdit}
                  onChange={(e) =>
                    setConfigDraft({
                      ...configDraft,
                      governingJurisdiction: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="block font-semibold text-slate-700">
                  Business Address
                </label>
                <RvInput
                  value={configDraft.businessAddress}
                  disabled={!canAdminEdit}
                  onChange={(e) =>
                    setConfigDraft({
                      ...configDraft,
                      businessAddress: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">
                  Support Email
                </label>
                <RvInput
                  value={configDraft.supportEmail}
                  disabled={!canAdminEdit}
                  onChange={(e) =>
                    setConfigDraft({
                      ...configDraft,
                      supportEmail: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">
                  Privacy Contact
                </label>
                <RvInput
                  value={configDraft.privacyContact}
                  disabled={!canAdminEdit}
                  onChange={(e) =>
                    setConfigDraft({
                      ...configDraft,
                      privacyContact: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="block font-semibold text-slate-700">
                  Legal Contact
                </label>
                <RvInput
                  value={configDraft.legalContact}
                  disabled={!canAdminEdit}
                  onChange={(e) =>
                    setConfigDraft({
                      ...configDraft,
                      legalContact: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            {canAdminEdit && (
              <RvButton
                type="submit"
                size="sm"
                className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Save Legal Settings
              </RvButton>
            )}
          </form>
        )}
      </div>

      {/* Edit Document Drawer (Admin Only) */}
      <RvDrawer
        open={editingDoc !== null}
        onClose={() => setEditingDoc(null)}
        title={`Edit \u2014 ${editingDoc?.title ?? ""}`}
      >
        {editingDoc && (
          <form className="space-y-3 text-xs" onSubmit={handleSaveDoc}>
            <div className="space-y-1">
              <label className="block font-semibold text-slate-700">
                Version Number
              </label>
              <RvInput
                value={draftVersion}
                onChange={(e) => setDraftVersion(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="block font-semibold text-slate-700">
                Effective Date
              </label>
              <RvInput
                value={draftEffective}
                onChange={(e) => setDraftEffective(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="block font-semibold text-slate-700">
                Short Description
              </label>
              <RvInput
                value={draftDesc}
                onChange={(e) => setDraftDesc(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="block font-semibold text-slate-700">
                Version Change Summary
              </label>
              <RvInput
                placeholder="e.g. Updated DPDP retention clause after counsel review"
                value={draftSummary}
                onChange={(e) => setDraftSummary(e.target.value)}
              />
            </div>
            <RvButton
              type="submit"
              size="sm"
              className="w-full h-10 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
            >
              Save Document Update
            </RvButton>
          </form>
        )}
      </RvDrawer>
    </div>
  );
}
