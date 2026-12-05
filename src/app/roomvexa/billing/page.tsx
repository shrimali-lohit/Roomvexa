"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  CreditCard,
  Crown,
  Download,
  Info,
  Receipt,
} from "lucide-react";
import { SUBSCRIPTION_PLANS } from "@/config/plans";
import { useOrgContext } from "@/context/org-context";
import { usePGStore } from "@/context/pg-store";
import { RvModal } from "@/components/roomvexa/ui";
import type { PlanId } from "@/types/pg";
import { cn } from "@/lib/utils";

type BillingSectionId = "history" | "methods" | "invoices" | "details";

const PLAN_LABELS: Record<PlanId, string> = {
  basic: "Basic",
  smart: "Smart",
  ai_pro: "AI Pro",
};

function formatBillingDate(isoDate?: string | null): string {
  if (!isoDate) return "Not scheduled";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "Not scheduled";
  const next = new Date(parsed.getTime() + 30 * 24 * 60 * 60 * 1000);
  return next.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function RoomvexaBillingPage() {
  const router = useRouter();
  const { organization } = useOrgContext();
  const { planId } = usePGStore();
  const [activeSection, setActiveSection] = useState<BillingSectionId | null>(
    null
  );

  const resolvedPlanId: PlanId = organization?.planTier ?? planId;
  const planName = PLAN_LABELS[resolvedPlanId] ?? "Starter";
  const planConfig = SUBSCRIPTION_PLANS[resolvedPlanId];
  const subscriptionStatus = organization?.status ?? "Demo";
  const nextBillingLabel = organization
    ? `Next billing: ${formatBillingDate(organization.updatedAt)}`
    : "Local preview — no live billing cycle";

  const statusToneClass =
    subscriptionStatus === "Active"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : subscriptionStatus === "Suspended"
        ? "bg-amber-50 text-amber-800 border-amber-200"
        : "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]";

  const menuItems: {
    id: BillingSectionId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "history", label: "Billing History", icon: Receipt },
    { id: "methods", label: "Payment Methods", icon: CreditCard },
    { id: "invoices", label: "Download Invoices", icon: Download },
    { id: "details", label: "Subscription Details", icon: Clock },
  ];

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/roomvexa/pricing");
    }
  };

  const modalTitle =
    menuItems.find((item) => item.id === activeSection)?.label ?? "";

  return (
    <div className="py-2 sm:py-6 flex justify-center">
      <div className="w-full max-w-[380px] rounded-[20px] border border-[#E2E8F0] bg-white px-4 py-5 shadow-sm sm:px-6 sm:py-6">
        {/* Top Back Arrow */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Back"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>

        {/* Centered Header Icon & Title */}
        <div className="mt-1 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
            <ClipboardCheck className="h-5.5 w-5.5" />
          </div>
          <h1 className="mt-3 text-lg font-bold tracking-tight text-slate-900">
            Billing &amp; Subscription
          </h1>
        </div>

        {/* Subscription Summary Card */}
        <div className="mt-4 rounded-xl border border-slate-200/90 bg-slate-50/60 px-4 py-3.5 text-center space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Crown className="h-5 w-5 shrink-0 text-amber-500" />
              <span className="text-sm font-bold text-slate-900 truncate">
                {planName}
              </span>
            </div>
            <span
              className={cn(
                "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                statusToneClass
              )}
            >
              {subscriptionStatus}
            </span>
          </div>
          <p className="text-xs text-slate-500">{nextBillingLabel}</p>
        </div>

        {/* Four Menu Rows */}
        <div className="mt-4 space-y-2.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-left transition-colors hover:border-[#BFDBFE] hover:bg-[#EFF6FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] cursor-pointer"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0 text-slate-500" />
                  <span className="text-xs sm:text-sm font-medium text-slate-800 truncate">
                    {item.label}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Detail Modal (Honest state, no fake downloads) */}
      <RvModal
        open={activeSection !== null}
        onClose={() => setActiveSection(null)}
        title={modalTitle}
      >
        {activeSection === "history" && (
          <div className="space-y-4 text-xs text-slate-600">
            <div className="flex items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-[#1E293B]">
              <Info className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-0.5" />
              <p>
                Billing history is not connected to a live payment gateway yet.
                No backend transactions have been recorded for this workspace.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Link
                href="/roomvexa/pricing"
                className="inline-flex h-9 items-center justify-center rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                View Plans
              </Link>
            </div>
          </div>
        )}

        {activeSection === "methods" && (
          <div className="space-y-4 text-xs text-slate-600">
            <div className="flex items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-[#1E293B]">
              <Info className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-0.5" />
              <p>
                Supported checkout methods (UPI, Credit/Debit Card, Net Banking)
                are configured in mock mode. Saved payment methods require live
                gateway integration.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Link
                href="/roomvexa/checkout"
                className="inline-flex h-9 items-center justify-center rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                Open Checkout
              </Link>
            </div>
          </div>
        )}

        {activeSection === "invoices" && (
          <div className="space-y-4 text-xs text-slate-600">
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
              <Info className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <p>
                No invoices are available for download yet. PDF invoice
                downloads will become active once a live billing provider is
                connected.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveSection(null)}
                className="inline-flex h-9 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {activeSection === "details" && (
          <div className="space-y-4 text-xs text-slate-600">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Current Plan</span>
                <span className="font-semibold text-slate-900">{planName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Status</span>
                <span className="font-semibold text-slate-900">
                  {subscriptionStatus}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Max Properties</span>
                <span className="font-semibold text-slate-900">
                  {planConfig.maxProperties}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">WhatsApp Quota</span>
                <span className="font-semibold text-slate-900">
                  {planConfig.monthlyWhatsAppLimit} / month
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">AI Query Quota</span>
                <span className="font-semibold text-slate-900">
                  {planConfig.monthlyAiQueryLimit} / month
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Link
                href="/roomvexa/pricing"
                className="inline-flex h-9 items-center justify-center rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                Change Plan
              </Link>
            </div>
          </div>
        )}
      </RvModal>
    </div>
  );
}
