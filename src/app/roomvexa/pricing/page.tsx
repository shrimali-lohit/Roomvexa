"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Crown, Sparkles } from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvCardHeader,
  RvModal,
} from "@/components/roomvexa/ui";
import { cn } from "@/lib/utils";

interface PricingPlanCardData {
  id: "starter" | "growth" | "ai_pro";
  name: string;
  tagline: string;
  monthlyPriceInr: number;
  features: string[];
  ctaLabel: string;
  recommended?: boolean;
  hasCrown?: boolean;
  propertyLabel: string;
  whatsappQuota: string;
  aiQuota: string;
}

const ROOMVEXA_PLANS: PricingPlanCardData[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Essential management",
    monthlyPriceInr: 1499,
    features: [
      "Up to 1 property",
      "Up to 50 beds",
      "Residents & contracts",
      "Rent & payments",
      "Maintenance complaints",
      "Basic reports",
    ],
    ctaLabel: "Start Free Trial",
    propertyLabel: "Up to 1 property",
    whatsappQuota: "Manual",
    aiQuota: "—",
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "Automation & scale",
    monthlyPriceInr: 2999,
    features: [
      "Up to 5 properties",
      "Up to 250 beds",
      "Everything in Starter",
      "WhatsApp automation",
      "Staff & permissions",
      "Advanced reports",
    ],
    ctaLabel: "Start 14-Day Trial",
    recommended: true,
    propertyLabel: "Up to 5 properties",
    whatsappQuota: "1,000 msgs/mo",
    aiQuota: "—",
  },
  {
    id: "ai_pro",
    name: "AI Pro",
    tagline: "AI + Automation",
    monthlyPriceInr: 4999,
    features: [
      "Unlimited properties",
      "Unlimited beds",
      "Everything in Growth",
      "AI Copilot (Owner)",
      "Resident AI Chatbot",
      "Smart insights & alerts",
    ],
    ctaLabel: "Start 7-Day Trial",
    hasCrown: true,
    propertyLabel: "Unlimited properties",
    whatsappQuota: "5,000 msgs/mo",
    aiQuota: "2,000 / mo",
  },
];

export default function RoomvexaPricingPage() {
  const router = useRouter();
  const { market } = useRoomvexa();
  const [cycle, setCycle] = useState<"monthly" | "yearly">("monthly");
  const [selectedPlan, setSelectedPlan] = useState<PricingPlanCardData | null>(
    null
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Centered Header */}
      <div className="text-center space-y-1.5 px-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Choose your plan
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Powerful tools for shared living management
        </p>
      </div>

      {/* Centered Monthly / Yearly Toggle */}
      <div className="flex justify-center px-1">
        <div
          className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-2xs"
          role="tablist"
          aria-label="Billing cycle"
        >
          <button
            type="button"
            role="tab"
            aria-selected={cycle === "monthly"}
            onClick={() => setCycle("monthly")}
            className={cn(
              "min-h-[38px] rounded-full px-5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer",
              cycle === "monthly"
                ? "bg-[#1D4ED8] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={cycle === "yearly"}
            onClick={() => setCycle("yearly")}
            className={cn(
              "inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer",
              cycle === "yearly"
                ? "bg-[#1D4ED8] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            <span>Yearly</span>
            <span className="whitespace-nowrap rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Responsive 1 -> 2 -> 3 Column Plan Grid */}
      <div className="grid grid-cols-1 gap-4 pt-3 md:grid-cols-2 lg:grid-cols-3 lg:items-stretch">
        {ROOMVEXA_PLANS.map((plan) => {
          const displayPrice =
            cycle === "yearly"
              ? Math.round(plan.monthlyPriceInr * 0.8)
              : plan.monthlyPriceInr;

          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col justify-between rounded-2xl border bg-white p-5 sm:p-6 transition-shadow hover:shadow-sm",
                plan.recommended
                  ? "border-[#1D4ED8] bg-gradient-to-b from-[#EFF6FF] via-white to-[#EFF6FF] ring-1 ring-[#1D4ED8]/20 shadow-xs"
                  : plan.hasCrown
                    ? "border-[#BFDBFE] bg-white"
                    : "border-slate-200/90 bg-white"
              )}
            >
              {plan.recommended && (
                <div className="mb-3 flex justify-center lg:absolute lg:-top-3.5 lg:left-1/2 lg:-translate-x-1/2 lg:mb-0">
                  <span className="inline-flex items-center rounded-full bg-[#1D4ED8] px-3.5 py-1 text-[11px] font-semibold text-white shadow-xs whitespace-nowrap">
                    Recommended
                  </span>
                </div>
              )}

              <div className="space-y-4">
                {/* Plan Title & Tagline */}
                <div className={cn(plan.recommended && "lg:pt-2")}>
                  <div className="flex items-center gap-2">
                    {plan.hasCrown && (
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                        <Crown className="h-4 w-4" />
                      </span>
                    )}
                    <h2 className="text-lg font-bold tracking-tight text-slate-900">
                      {plan.name}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{plan.tagline}</p>
                </div>

                {/* Prominent Price */}
                <div className="flex flex-wrap items-baseline gap-1">
                  <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                    ₹{displayPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-500 whitespace-nowrap">
                    /month
                  </span>
                  {cycle === "yearly" && (
                    <span className="ml-1 text-[11px] font-medium text-emerald-700 whitespace-nowrap">
                      (billed yearly)
                    </span>
                  )}
                </div>

                {/* Feature List */}
                <ul className="space-y-2.5 border-t border-slate-100 pt-4 text-xs sm:text-sm text-slate-700">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                      <span className="leading-snug">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Full-Width 44px+ CTA Button */}
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(plan)}
                  className={cn(
                    "inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1",
                    plan.recommended
                      ? "bg-[#1D4ED8] text-white hover:bg-[#1E40AF] shadow-xs"
                      : "border border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#EFF6FF]"
                  )}
                >
                  {plan.ctaLabel}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Plan Comparison Table */}
      <RvCard>
        <RvCardHeader
          title="Plan Comparison Matrix"
          description="Compare limits and capabilities across plans"
          action={<RvBadge tone="blue">{market.countryName}</RvBadge>}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 font-semibold">Capability</th>
                {ROOMVEXA_PLANS.map((p) => (
                  <th key={p.id} className="px-4 py-3 font-semibold">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-3 font-medium text-slate-700">
                  Properties
                </td>
                {ROOMVEXA_PLANS.map((p) => (
                  <td key={p.id} className="px-4 py-3">
                    {p.propertyLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-700">
                  WhatsApp Quota
                </td>
                {ROOMVEXA_PLANS.map((p) => (
                  <td key={p.id} className="px-4 py-3">
                    {p.whatsappQuota}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-700">
                  AI Queries
                </td>
                {ROOMVEXA_PLANS.map((p) => (
                  <td key={p.id} className="px-4 py-3">
                    {p.aiQuota}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-700">
                  Free Trial
                </td>
                {ROOMVEXA_PLANS.map((p) => (
                  <td key={p.id} className="px-4 py-3">
                    <Check className="h-4 w-4 text-emerald-600" />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </RvCard>

      <RvModal
        open={selectedPlan !== null}
        onClose={() => setSelectedPlan(null)}
        title={`Upgrade / Start Trial — ${selectedPlan?.name ?? ""}`}
        description="Mock checkout preview — no real payment gateway connected"
      >
        <div className="space-y-4 text-xs text-slate-600">
          <div className="rounded-xl bg-[#EFF6FF] p-3 text-[#1E293B] flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
            <span>
              Market: {market.countryName} ({market.currencyCode}) • Cycle:{" "}
              {cycle}
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <RvButton
              variant="outline"
              size="sm"
              onClick={() => setSelectedPlan(null)}
            >
              Cancel
            </RvButton>
            <RvButton
              size="sm"
              className="bg-[#1D4ED8] hover:bg-[#1E40AF]"
              onClick={() => {
                if (!selectedPlan) return;
                const target = `/roomvexa/checkout?plan=${selectedPlan.id}&cycle=${cycle}`;
                setSelectedPlan(null);
                router.push(target);
              }}
            >
              Continue to Checkout
            </RvButton>
          </div>
        </div>
      </RvModal>
    </div>
  );
}
