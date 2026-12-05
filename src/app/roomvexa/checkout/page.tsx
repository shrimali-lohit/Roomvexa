"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  CreditCard,
  Crown,
  Landmark,
  Loader2,
  Lock,
  Smartphone,
  XCircle,
} from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import { cn } from "@/lib/utils";

type PlanId = "starter" | "growth" | "ai_pro";
type BillingCycle = "monthly" | "yearly";
type PaymentMethodId = "upi" | "card" | "netbanking";

interface CheckoutPlan {
  id: PlanId;
  name: string;
  monthlyPriceInr: number;
}

const CHECKOUT_PLANS: Record<PlanId, CheckoutPlan> = {
  starter: { id: "starter", name: "Starter Plan", monthlyPriceInr: 1499 },
  growth: { id: "growth", name: "Growth Plan", monthlyPriceInr: 2999 },
  ai_pro: { id: "ai_pro", name: "AI Pro Plan", monthlyPriceInr: 4999 },
};

function resolvePlanId(raw: string | null): PlanId {
  if (raw === "starter" || raw === "growth" || raw === "ai_pro") {
    return raw;
  }
  return "ai_pro";
}

function resolveCycle(raw: string | null): BillingCycle {
  return raw === "yearly" ? "yearly" : "monthly";
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { showToast } = useRoomvexa();

  const initialPlanId = resolvePlanId(searchParams.get("plan"));
  const initialCycle = resolveCycle(searchParams.get("cycle"));

  const [planId] = useState<PlanId>(initialPlanId);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initialCycle);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("upi");
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const selectedPlan = CHECKOUT_PLANS[planId];
  const discountedMonthly = Math.round(selectedPlan.monthlyPriceInr * 0.8);
  const payableAmount =
    billingCycle === "yearly"
      ? discountedMonthly * 12
      : selectedPlan.monthlyPriceInr;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    // Mock/demo payment preview only — never initiates a real transaction.
    window.setTimeout(() => {
      setSubmitting(false);
      setCompleted(true);
      showToast(
        `Mock subscription activated: ${selectedPlan.name} (${billingCycle})`
      );
    }, 450);
  };

  return (
    <div className="py-2 sm:py-6 flex justify-center">
      <div className="w-full max-w-[380px] rounded-[20px] border border-[#E2E8F0] bg-white px-4 py-5 shadow-sm sm:px-6 sm:py-6">
        {/* Top Back Arrow */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/roomvexa/pricing"
            aria-label="Back to pricing"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#1D4ED8]">
            Mock Checkout
          </span>
        </div>

        {/* Centered Circular Header Icon & Title */}
        <div className="mt-1 flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
            <XCircle className="h-5 w-5" />
          </div>
          <h1 className="mt-3 text-lg font-bold tracking-tight text-slate-900">
            Complete your subscription
          </h1>
        </div>

        {completed ? (
          <div className="mt-5 space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-900">
                {selectedPlan.name} Activated (Demo)
              </p>
              <p className="text-xs text-slate-500">
                Mock ₹{payableAmount.toLocaleString("en-IN")} ({billingCycle}) via{" "}
                {paymentMethod === "upi"
                  ? "UPI"
                  : paymentMethod === "card"
                    ? "Credit / Debit Card"
                    : "Net Banking"}
              </p>
            </div>
            <Link
              href="/roomvexa/owner"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white hover:bg-[#1E40AF]"
            >
              Go to Owner Dashboard
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePay} className="mt-4 space-y-4">
            {/* Selected Plan Summary Card */}
            <div className="flex items-center gap-3 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                <Crown className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {selectedPlan.name}
                </p>
                <p className="text-xs font-medium text-slate-600">
                  ₹{payableAmount.toLocaleString("en-IN")} /{" "}
                  {billingCycle === "yearly" ? "year" : "month"}
                  {billingCycle === "yearly" && (
                    <span className="ml-1 text-[10px] font-semibold text-emerald-700">
                      (20% off)
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Billing Cycle Dropdown */}
            <div className="space-y-1.5">
              <label
                htmlFor="checkout-billing-cycle"
                className="block text-xs font-semibold text-slate-700"
              >
                Billing cycle
              </label>
              <div className="relative">
                <select
                  id="checkout-billing-cycle"
                  value={billingCycle}
                  onChange={(e) =>
                    setBillingCycle(e.target.value as BillingCycle)
                  }
                  disabled={submitting}
                  className="h-10.5 w-full appearance-none rounded-xl border border-slate-200/90 bg-white pl-3 pr-9 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50"
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly (Save 20%)</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            {/* Payment Method Radio Cards */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-700">
                Payment method
              </span>

              <div
                role="radiogroup"
                aria-label="Payment method"
                className="space-y-2"
              >
                {/* UPI */}
                <label
                  className={cn(
                    "flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer",
                    paymentMethod === "upi"
                      ? "border-[#1D4ED8] bg-[#EFF6FF]"
                      : "border-slate-200/90 bg-white hover:bg-slate-50"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={paymentMethod === "upi"}
                      onChange={() => setPaymentMethod("upi")}
                      disabled={submitting}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        paymentMethod === "upi"
                          ? "border-[#1D4ED8] bg-[#1D4ED8]"
                          : "border-slate-300 bg-white"
                      )}
                    >
                      {paymentMethod === "upi" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>
                    <Smartphone className="h-4 w-4 shrink-0 text-slate-600" />
                    <span className="font-semibold text-slate-900">UPI</span>
                    <span className="text-[11px] font-medium text-slate-500 truncate">
                      (Recommended)
                    </span>
                  </span>
                </label>

                {/* Credit / Debit Card */}
                <label
                  className={cn(
                    "flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer",
                    paymentMethod === "card"
                      ? "border-[#1D4ED8] bg-[#EFF6FF]"
                      : "border-slate-200/90 bg-white hover:bg-slate-50"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === "card"}
                      onChange={() => setPaymentMethod("card")}
                      disabled={submitting}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        paymentMethod === "card"
                          ? "border-[#1D4ED8] bg-[#1D4ED8]"
                          : "border-slate-300 bg-white"
                      )}
                    >
                      {paymentMethod === "card" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>
                    <CreditCard className="h-4 w-4 shrink-0 text-slate-600" />
                    <span className="font-medium text-slate-800 truncate">
                      Credit / Debit Card
                    </span>
                  </span>

                  <span
                    className="flex shrink-0 items-center gap-1.5"
                    aria-hidden="true"
                  >
                    <span className="text-[10px] font-extrabold tracking-tight text-[#1D4ED8]">
                      VISA
                    </span>
                    <span className="inline-flex items-center">
                      <span className="h-3.5 w-3.5 rounded-full bg-red-500" />
                      <span className="-ml-1.5 h-3.5 w-3.5 rounded-full bg-amber-400/90" />
                    </span>
                  </span>
                </label>

                {/* Net Banking */}
                <label
                  className={cn(
                    "flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer",
                    paymentMethod === "netbanking"
                      ? "border-[#1D4ED8] bg-[#EFF6FF]"
                      : "border-slate-200/90 bg-white hover:bg-slate-50"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="netbanking"
                      checked={paymentMethod === "netbanking"}
                      onChange={() => setPaymentMethod("netbanking")}
                      disabled={submitting}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        paymentMethod === "netbanking"
                          ? "border-[#1D4ED8] bg-[#1D4ED8]"
                          : "border-slate-300 bg-white"
                      )}
                    >
                      {paymentMethod === "netbanking" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>
                    <Landmark className="h-4 w-4 shrink-0 text-slate-600" />
                    <span className="font-medium text-slate-800">
                      Net Banking
                    </span>
                  </span>
                </label>
              </div>
            </div>

            {/* Pay Button */}
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                `Pay ₹${payableAmount.toLocaleString("en-IN")}`
              )}
            </button>

            {/* Security Footer */}
            <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-500">
              <Lock className="h-3 w-3 text-slate-400" />
              Secure payment with encryption
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default function RoomvexaCheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-[400px]" />}>
      <CheckoutContent />
    </Suspense>
  );
}
