"use client";

import React, { useState } from "react";
import { Check, Edit3 } from "lucide-react";
import { useSuperAdmin } from "@/components/roomvexa/admin-mock-context";
import type { AdminPlanConfig } from "@/lib/roomvexa-admin-mock";
import {
  RvAlert,
  RvBadge,
  RvButton,
  RvCard,
  RvCardHeader,
  RvInput,
  RvModal,
} from "@/components/roomvexa/ui";

export default function AdminPlansPage() {
  const { plans, updatePlanConfig, togglePlanEnabled } = useSuperAdmin();
  const [editingPlan, setEditingPlan] = useState<AdminPlanConfig | null>(null);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Plans &amp; Pricing Manager
        </h1>
        <p className="text-xs text-slate-500">
          Configure Starter, Growth &amp; AI Pro plans (Mock Prototype)
        </p>
      </div>

      <RvAlert
        tone="warning"
        title="Demo Configuration Notice"
        description="Demo configuration only — changes do not affect real customers."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <RvCard key={p.id} className="p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">{p.name}</h3>
                <RvBadge tone={p.enabled ? "success" : "danger"}>
                  {p.enabled ? "Enabled" : "Disabled"}
                </RvBadge>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">
                  ${p.monthlyPriceUsd}
                  <span className="text-xs font-normal text-slate-500">/mo</span>
                </p>
                <p className="text-xs text-slate-500">
                  Annual: ${p.annualPriceUsd}/mo • {p.propertyLimit} props •{" "}
                  {p.bedLimitLabel}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
                <p>
                  WhatsApp Allowance:{" "}
                  <strong>{p.whatsappAllowance.toLocaleString()}</strong>/mo
                </p>
                <p>
                  AI Allowance: <strong>{p.aiAllowance.toLocaleString()}</strong>
                  /mo
                </p>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#1D4ED8] shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-2">
              <RvButton
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => setEditingPlan({ ...p })}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Plan
              </RvButton>
              <RvButton
                size="sm"
                variant={p.enabled ? "danger" : "primary"}
                onClick={() => togglePlanEnabled(p.id)}
              >
                {p.enabled ? "Disable" : "Enable"}
              </RvButton>
            </div>
          </RvCard>
        ))}
      </div>

      {/* Comparison Table */}
      <RvCard>
        <RvCardHeader title="Plan Comparison" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Limit / Metric</th>
                {plans.map((p) => (
                  <th key={p.id} className="px-4 py-3 font-semibold">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-3 font-medium">Monthly Price</td>
                {plans.map((p) => (
                  <td key={p.id} className="px-4 py-3">${p.monthlyPriceUsd}</td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">Property Limit</td>
                {plans.map((p) => (
                  <td key={p.id} className="px-4 py-3">{p.propertyLimit}</td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">WhatsApp Allowance</td>
                {plans.map((p) => (
                  <td key={p.id} className="px-4 py-3">
                    {p.whatsappAllowance.toLocaleString()}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">AI Allowance</td>
                {plans.map((p) => (
                  <td key={p.id} className="px-4 py-3">
                    {p.aiAllowance.toLocaleString()}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </RvCard>

      <RvModal
        open={editingPlan !== null}
        onClose={() => setEditingPlan(null)}
        title={`Edit ${editingPlan?.name ?? ""} Plan`}
        description="Demo configuration only — changes do not affect real customers."
      >
        {editingPlan && (
          <form
            className="space-y-3 text-xs"
            onSubmit={(e) => {
              e.preventDefault();
              updatePlanConfig(editingPlan);
              setEditingPlan(null);
            }}
          >
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Monthly Price ($)
                </label>
                <RvInput
                  type="number"
                  min={1}
                  value={editingPlan.monthlyPriceUsd}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      monthlyPriceUsd: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Annual Price ($/mo)
                </label>
                <RvInput
                  type="number"
                  min={1}
                  value={editingPlan.annualPriceUsd}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      annualPriceUsd: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Properties
                </label>
                <RvInput
                  type="number"
                  min={1}
                  value={editingPlan.propertyLimit}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      propertyLimit: Number(e.target.value) || 1,
                    })
                  }
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  WhatsApp
                </label>
                <RvInput
                  type="number"
                  min={0}
                  value={editingPlan.whatsappAllowance}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      whatsappAllowance: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  AI Queries
                </label>
                <RvInput
                  type="number"
                  min={0}
                  value={editingPlan.aiAllowance}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      aiAllowance: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <RvButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingPlan(null)}
              >
                Cancel
              </RvButton>
              <RvButton type="submit" size="sm">
                Save Mock Changes
              </RvButton>
            </div>
          </form>
        )}
      </RvModal>
    </div>
  );
}
