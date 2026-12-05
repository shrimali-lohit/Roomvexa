"use client";

import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { SUBSCRIPTION_PLANS } from "@/config/plans";
import { usePGStore } from "@/context/pg-store";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export function UpgradeModal() {
  const { upgradePrompt, closeUpgradePrompt, setPlanId, pushToast } = usePGStore();
  const targetPlan = SUBSCRIPTION_PLANS[upgradePrompt.requiredPlan];

  return (
    <Modal
      open={upgradePrompt.open}
      onClose={closeUpgradePrompt}
      title={upgradePrompt.title}
      description="Plan feature & limit control (centralized configuration)"
      maxWidth="sm"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
          <div className="flex items-center gap-2 text-[#1D4ED8]">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-semibold">
              {targetPlan.name} Plan — ₹{targetPlan.priceMonthlyINR.toLocaleString("en-IN")}/month
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#1E293B]">
            {upgradePrompt.description}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={closeUpgradePrompt}>
            Maybe Later
          </Button>
          <Button
            onClick={() => {
              setPlanId(targetPlan.id);
              closeUpgradePrompt();
              pushToast({
                title: `Switched to ${targetPlan.name} (Demo)`,
                description: "You can now test features included in this plan.",
                variant: "success",
              });
            }}
          >
            Switch to {targetPlan.name} (Demo)
          </Button>
        </div>
        <div className="border-t border-slate-100 pt-3 text-center">
          <Link
            href="/pricing"
            onClick={closeUpgradePrompt}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] hover:underline"
          >
            Compare all 3 plans <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </Modal>
  );
}
