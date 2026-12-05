"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Building2,
  ChevronLeft,
  Headphones,
  Info,
  Shield,
  SlidersHorizontal,
} from "lucide-react";
import { useOrgContext } from "@/context/org-context";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import type { GlobalMarketCode } from "@/types/roomvexa-global";
import { RvBadge, RvSelect } from "@/components/roomvexa/ui";

const SECTION_META: Record<
  string,
  { title: string; subtitle: string }
> = {
  organization: {
    title: "Organization",
    subtitle: "Organization identity, plan tier & workspace profile",
  },
  preferences: {
    title: "Business Preferences",
    subtitle: "Market region, currency & timezone display",
  },
  security: {
    title: "Security",
    subtitle: "Authentication session & RBAC access overview",
  },
  support: {
    title: "Help & Support",
    subtitle: "Documentation, onboarding & workspace assistance",
  },
};

export default function RoomvexaSettingsSectionPage() {
  const params = useParams<{ section: string }>();
  const section = params.section;
  const meta = SECTION_META[section];

  const { isConnected, organization, role, userId } = useOrgContext();
  const { marketCode, setMarketCode, market } = useRoomvexa();

  if (!meta) {
    return (
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-2xs space-y-3">
          <p className="text-sm font-bold text-slate-900">
            Settings section not found
          </p>
          <Link
            href="/roomvexa/owner/settings"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF]"
          >
            Back to Settings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs sm:p-5 space-y-4">
        {/* Header with Back Arrow */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/roomvexa/owner/settings"
              aria-label="Back to Settings"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold tracking-tight text-slate-900">
                {meta.title}
              </h1>
              <p className="truncate text-xs text-slate-500">{meta.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Section 1: Organization */}
        {section === "organization" && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                  <Building2 className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {organization?.name ?? "Demo Workspace"}
                  </p>
                  <p className="truncate text-slate-500">
                    {organization
                      ? `Slug: ${organization.slug}`
                      : "Unauthenticated preview"}
                  </p>
                </div>
              </div>
              <RvBadge tone="blue">
                {organization ? organization.status : "Demo"}
              </RvBadge>
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-slate-500">Plan Tier</span>
                <span className="font-semibold uppercase text-slate-900">
                  {organization?.planTier ?? "starter (demo)"}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-slate-500">Your Role</span>
                <span className="font-semibold capitalize text-slate-900">
                  {role ?? "Demo Owner"}
                </span>
              </div>
            </div>

            <Link
              href="/onboarding"
              className="flex h-10 w-full items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF]"
            >
              Organization Setup
            </Link>
          </div>
        )}

        {/* Section 2: Business Preferences */}
        {section === "preferences" && (
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-[#1E293B]">
              <SlidersHorizontal className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
              <p>
                Preview currency and localization preferences for the Roomvexa
                workspace. Changes apply to your current session.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="pref-market-select"
                className="block font-semibold text-slate-700"
              >
                Operating Market &amp; Currency
              </label>
              <RvSelect
                id="pref-market-select"
                value={marketCode}
                onChange={(e) =>
                  setMarketCode(e.target.value as GlobalMarketCode)
                }
              >
                <option value="IN">India &middot; INR (₹)</option>
                <option value="UK">United Kingdom &middot; GBP (£)</option>
                <option value="AU">Australia &middot; AUD (A$)</option>
                <option value="AE">UAE &middot; AED</option>
              </RvSelect>
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-slate-500">Timezone</span>
                <span className="font-semibold text-slate-900">
                  {market.timezone}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-slate-500">Terminology</span>
                <span className="font-semibold text-slate-900">
                  {market.terminology.propertyPlural} /{" "}
                  {market.terminology.residentPlural}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Section 3: Security */}
        {section === "security" && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                <Shield className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">
                  {isConnected && userId
                    ? "Authenticated Session Active"
                    : "Preview Mode (Not Signed In)"}
                </p>
                <p className="truncate text-slate-500">
                  {organization
                    ? `Organization: ${organization.name}`
                    : "No active organization selected"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-[#1E293B]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
              <p>
                Organization membership, invitations, and role changes are
                protected by Supabase Row Level Security and server-side RPCs.
              </p>
            </div>

            <Link
              href="/roomvexa/owner/staff"
              className="flex h-10 w-full items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF]"
            >
              Manage Staff &amp; Permissions
            </Link>
          </div>
        )}

        {/* Section 4: Help & Support */}
        {section === "support" && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                <Headphones className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Roomvexa Support Center
                </p>
                <p className="text-slate-500">
                  Workspace setup, billing &amp; operator guides
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Link
                href="/onboarding"
                className="flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white font-semibold text-slate-800 hover:bg-slate-50"
              >
                Launch Organization Setup
              </Link>
              <Link
                href="/roomvexa/billing"
                className="flex h-10 w-full items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF]"
              >
                View Billing &amp; Subscription
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
