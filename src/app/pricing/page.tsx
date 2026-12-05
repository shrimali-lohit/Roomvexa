"use client";

import { Check, Crown, MessageCircle, Sparkles, X, Zap } from "lucide-react";
import { PLAN_LIST, SUBSCRIPTION_PLANS } from "@/config/plans";
import { usePGStore } from "@/context/pg-store";
import { OwnerOnlyGuard } from "@/components/auth/owner-only-guard";
import { cn, formatDateIN } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function PricingContent() {
  const { planId, setPlanId, properties, usage, checkFeature, pushToast } =
    usePGStore();

  const currentPlan = SUBSCRIPTION_PLANS[planId];
  const waLimit = currentPlan.monthlyWhatsAppLimit;
  const waPct = waLimit > 0 ? Math.min(100, Math.round((usage.whatsappUsed / waLimit) * 100)) : 0;
  const waRemaining = Math.max(0, waLimit - usage.whatsappUsed);

  const aiLimit = currentPlan.monthlyAiQueryLimit;
  const aiPct = aiLimit > 0 ? Math.min(100, Math.round((usage.aiQueriesUsed / aiLimit) * 100)) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Subscription & Usage Limits
            </h1>
            <Badge variant="info">Demo Mode</Badge>
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Simple monthly pricing for Indian PG owners. Centralized plan rules & quota tracking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (
                checkFeature(
                  "whatsapp_automation",
                  "Automated WhatsApp Rent Reminders"
                )
              ) {
                pushToast({
                  title: "Feature unlocked",
                  description: `Automated WhatsApp Rent Reminders are included in your ${currentPlan.name} plan.`,
                  variant: "info",
                });
              }
            }}
          >
            Test WhatsApp Gate
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (
                checkFeature("ai_owner_assistant", "AI Business Assistant")
              ) {
                pushToast({
                  title: "Feature unlocked",
                  description: `AI Business Assistant is included in your ${currentPlan.name} plan.`,
                  variant: "info",
                });
              }
            }}
          >
            Test AI Pro Gate
          </Button>
        </div>
      </div>

      {/* Current Subscription & Usage Overview */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Current Active Plan</CardDescription>
            <CardTitle className="flex items-center justify-between text-lg">
              <span>{currentPlan.name}</span>
              <Badge variant="emerald">
                ₹{currentPlan.priceMonthlyINR.toLocaleString("en-IN")}/mo
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Properties Used</span>
              <span className="font-semibold text-slate-900">
                {properties.length} / {currentPlan.maxProperties}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Next Quota Reset</span>
              <span className="font-semibold text-slate-900">
                {formatDateIN(usage.resetDate)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* WhatsApp Usage */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <MessageCircle className="h-4 w-4 text-[#1D4ED8]" />
                Monthly WhatsApp Quota
              </CardTitle>
              <span className="text-xs font-semibold text-slate-700">
                {waLimit === 0 ? "Not included" : `${waPct}% used`}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#1D4ED8] transition-all"
                style={{ width: `${waLimit === 0 ? 0 : waPct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Used: {waLimit === 0 ? 0 : usage.whatsappUsed}</span>
              <span>Remaining: {waRemaining} / {waLimit}</span>
            </div>
          </CardContent>
        </Card>

        {/* AI Usage */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#1D4ED8]" />
                Monthly AI Queries & Credits
              </CardTitle>
              <span className="text-xs font-semibold text-slate-700">
                {aiLimit === 0 ? "AI Pro only" : `${aiPct}% used`}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#1D4ED8] transition-all"
                style={{ width: `${aiLimit === 0 ? 0 : aiPct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Used: {aiLimit === 0 ? 0 : usage.aiQueriesUsed}</span>
              <span>
                Credits left: {aiLimit === 0 ? 0 : usage.aiCreditsRemaining} / {aiLimit}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3-Plan Pricing Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PLAN_LIST.map((plan) => {
          const isCurrent = plan.id === planId;
          return (
            <Card
              key={plan.id}
              className={cn(
                "relative flex flex-col justify-between transition-shadow",
                plan.popular && "border-[#1D4ED8] ring-1 ring-[#1D4ED8] shadow-md",
                isCurrent && "bg-[#EFF6FF]/60"
              )}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge variant="emerald" className="px-3 py-0.5 shadow-xs">
                    <Crown className="h-3 w-3" /> Most Popular
                  </Badge>
                </div>
              )}

              <div>
                <CardHeader className="pt-6">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    {isCurrent && <Badge variant="success">Active</Badge>}
                  </div>
                  <CardDescription>{plan.tagline}</CardDescription>
                  <div className="pt-3">
                    <span className="text-3xl font-bold text-slate-900">
                      ₹{plan.priceMonthlyINR.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-slate-500"> / month</span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-2.5">
                  {plan.bulletPoints.map((point) => {
                    const isExcluded = point.startsWith("No ");
                    return (
                      <div
                        key={point}
                        className={cn(
                          "flex items-start gap-2 text-xs",
                          isExcluded ? "text-slate-400" : "text-slate-700"
                        )}
                      >
                        {isExcluded ? (
                          <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        ) : (
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                        )}
                        <span>{point}</span>
                      </div>
                    );
                  })}
                </CardContent>
              </div>

              <div className="p-4 pt-0 sm:p-5 sm:pt-0">
                <Button
                  className="w-full"
                  variant={isCurrent ? "outline" : plan.popular ? "default" : "secondary"}
                  disabled={isCurrent}
                  onClick={() => {
                    setPlanId(plan.id);
                    pushToast({
                      title: `Switched to ${plan.name} Plan (Demo)`,
                      description: "Plan limits and feature gates updated immediately.",
                      variant: "success",
                    });
                  }}
                >
                  {isCurrent ? "Current Plan" : `Select ${plan.name} (Demo)`}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Usage History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Zap className="h-4 w-4 text-[#1D4ED8]" />
            Monthly Usage History (Demo)
          </CardTitle>
          <CardDescription>
            No unlimited AI or WhatsApp usage. Designed for future paid add-ons in Phase 2.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {usage.history.map((h) => (
              <div
                key={h.month}
                className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
              >
                <p className="font-semibold text-slate-900">{h.month} 2026</p>
                <p className="mt-1 text-slate-600">WhatsApp: {h.whatsapp}</p>
                <p className="text-slate-600">AI Queries: {h.aiQueries}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PricingPage() {
  return (
    <OwnerOnlyGuard>
      <PricingContent />
    </OwnerOnlyGuard>
  );
}
