"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ChevronLeft,
  Clock,
  FileText,
  Mail,
  Printer,
  Scale,
} from "lucide-react";
import { useLegalContext } from "@/context/legal-context";
import type { LegalDocumentId } from "@/types/legal";
import { cn } from "@/lib/utils";
import { RvBadge, RvButton } from "@/components/roomvexa/ui";

export function LegalDocumentViewer({
  slug,
  backHref,
  backLabel = "Back",
}: {
  slug: string;
  backHref: string;
  backLabel?: string;
}) {
  const { documents, businessConfig } = useLegalContext();
  const doc = documents.find((d) => d.id === (slug as LegalDocumentId));

  if (!doc) {
    return (
      <div className="mx-auto w-full max-w-2xl py-6 px-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xs space-y-3">
          <FileText className="mx-auto h-8 w-8 text-[#1D4ED8]" />
          <h1 className="text-base font-bold text-[#1E293B]">
            Legal document not found
          </h1>
          <Link
            href={backHref}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF]"
          >
            {backLabel}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 print:max-w-none print:space-y-3">
      {/* Top Navigation & Print Action (hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ChevronLeft className="h-4 w-4" />
          {backLabel}
        </Link>
        <RvButton
          type="button"
          size="sm"
          variant="outline"
          onClick={() => window.print()}
          className="border-[#BFDBFE] text-[#1D4ED8] hover:bg-[#EFF6FF]"
        >
          <Printer className="h-3.5 w-3.5" />
          Print / Save PDF
        </RvButton>
      </div>

      {/* Draft Legal Disclaimer Banner */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p>
          <strong>DRAFT DOCUMENT:</strong> This document is provided as a
          structured SaaS template and requires formal review and approval by a
          qualified Indian lawyer before public launch. Displaying this page
          does not certify legal compliance.
        </p>
      </div>

      {/* Document Card */}
      <article className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs sm:p-7 space-y-6 print:border-0 print:shadow-none print:p-0">
        {/* Branding & Metadata */}
        <header className="border-b border-slate-100 pb-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D4ED8] text-xs font-bold text-white">
                RV
              </div>
              <span className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                Roomvexa Legal &amp; Trust
              </span>
            </div>
            <RvBadge
              tone={doc.status === "Published" ? "blue" : "warning"}
            >
              {doc.status}
            </RvBadge>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {doc.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            {doc.shortDescription}
          </p>

          <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Scale className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Version: <strong className="text-slate-800">{doc.version}</strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Effective:{" "}
              <strong className="text-slate-800">{doc.effectiveDate}</strong>
            </span>
            <span>
              Last updated:{" "}
              <strong className="text-slate-800">{doc.lastUpdated}</strong>
            </span>
          </div>
        </header>

        {/* Contents Navigation */}
        <nav
          aria-label="Document contents"
          className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 print:hidden"
        >
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            Contents
          </p>
          <div className="flex flex-wrap gap-2">
            {doc.sections.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#1D4ED8] hover:border-[#BFDBFE] hover:bg-[#EFF6FF]"
              >
                {sec.heading}
              </a>
            ))}
          </div>
        </nav>

        {/* Document Sections */}
        <div className="space-y-6">
          {doc.sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="scroll-mt-20 space-y-2.5">
              <h2 className="text-base font-bold text-slate-900">
                {sec.heading}
              </h2>
              {sec.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className={cn(
                    "text-xs sm:text-sm leading-relaxed text-slate-700",
                    p.startsWith("DRAFT NOTICE") &&
                      "rounded-lg bg-amber-50/80 px-3 py-2 text-amber-900 font-medium"
                  )}
                >
                  {p}
                </p>
              ))}
              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700">
                  {sec.bullets.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Contact & Entity Section */}
        <footer className="border-t border-slate-100 pt-5 space-y-2 text-xs text-slate-600">
          <p className="flex items-center gap-1.5 font-bold text-slate-900">
            <Mail className="h-4 w-4 text-[#1D4ED8]" />
            Legal &amp; Privacy Contact
          </p>
          <div className="grid gap-1.5 sm:grid-cols-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p>
              <span className="text-slate-500">Entity:</span>{" "}
              <strong className="text-slate-800">
                {businessConfig.legalBusinessName}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">Jurisdiction:</span>{" "}
              <strong className="text-slate-800">
                {businessConfig.governingJurisdiction}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">Address:</span>{" "}
              <strong className="text-slate-800">
                {businessConfig.businessAddress}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">Privacy Contact:</span>{" "}
              <strong className="text-slate-800">
                {businessConfig.privacyContact}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">Legal Contact:</span>{" "}
              <strong className="text-slate-800">
                {businessConfig.legalContact}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">Support:</span>{" "}
              <strong className="text-slate-800">
                {businessConfig.supportEmail}
              </strong>
            </p>
          </div>
        </footer>
      </article>
    </div>
  );
}
