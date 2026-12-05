"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import { useSuperAdmin } from "@/components/roomvexa/admin-mock-context";
import type {
  AdminOrganization,
  AdminPlanId,
} from "@/lib/roomvexa-admin-mock";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvConfirmDialog,
  RvDrawer,
  RvInput,
  RvSelect,
} from "@/components/roomvexa/ui";

export default function AdminSubscriptionsPage() {
  const {
    organizations,
    plans,
    changeOrgPlan,
    extendOrgTrial,
    markOrgPaid,
    setOrgStatus,
  } = useSuperAdmin();

  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [marketFilter, setMarketFilter] = useState("all");
  const [cycleFilter, setCycleFilter] = useState("all");
  const [selected, setSelected] = useState<AdminOrganization | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<{
    org: AdminOrganization;
    next: "Cancelled" | "Active";
  } | null>(null);

  const filtered = organizations.filter((o) => {
    const q = search.trim().toLowerCase();
    return (
      (!q || o.name.toLowerCase().includes(q)) &&
      (planFilter === "all" || o.planId === planFilter) &&
      (statusFilter === "all" || o.status === statusFilter) &&
      (marketFilter === "all" || o.market === marketFilter) &&
      (cycleFilter === "all" || o.billingCycle === cycleFilter)
    );
  });

  const activeSub = selected
    ? organizations.find((o) => o.id === selected.id) ?? selected
    : null;

  const activeCount = organizations.filter((o) => o.status === "Active").length;
  const trialCount = organizations.filter((o) => o.status === "Trial").length;
  const pastDueCount = organizations.filter((o) => o.status === "Past Due").length;
  const cancelledCount = organizations.filter((o) => o.status === "Cancelled").length;
  const mrr = organizations.reduce((s, o) => s + o.mrrUsd, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Subscriptions</h1>
        <p className="text-xs text-slate-500">
          Organization subscriptions, renewals &amp; mock billing actions
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <RvCard className="p-3.5">
          <p className="text-[11px] text-slate-500">Total</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{organizations.length}</p>
        </RvCard>
        <RvCard className="p-3.5">
          <p className="text-[11px] text-slate-500">Active</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">{activeCount}</p>
        </RvCard>
        <RvCard className="p-3.5">
          <p className="text-[11px] text-slate-500">Trial</p>
          <p className="mt-1 text-xl font-bold text-[#1D4ED8]">{trialCount}</p>
        </RvCard>
        <RvCard className="p-3.5">
          <p className="text-[11px] text-slate-500">Past Due</p>
          <p className="mt-1 text-xl font-bold text-amber-700">{pastDueCount}</p>
        </RvCard>
        <RvCard className="p-3.5">
          <p className="text-[11px] text-slate-500">Cancelled</p>
          <p className="mt-1 text-xl font-bold text-rose-700">{cancelledCount}</p>
        </RvCard>
        <RvCard className="p-3.5 bg-slate-950 text-white border-slate-800">
          <p className="text-[11px] text-slate-300">MRR (Mock)</p>
          <p className="mt-1 text-xl font-bold">${mrr}</p>
        </RvCard>
      </div>

      {/* Filters */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <RvInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search organization..."
            className="pl-9"
          />
        </div>
        <RvSelect value={planFilter} onChange={(e) => setPlanFilter(e.target.value)}>
          <option value="all">All Plans</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </RvSelect>
        <RvSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Trial">Trial</option>
          <option value="Past Due">Past Due</option>
          <option value="Suspended">Suspended</option>
          <option value="Cancelled">Cancelled</option>
        </RvSelect>
        <RvSelect value={marketFilter} onChange={(e) => setMarketFilter(e.target.value)}>
          <option value="all">All Markets</option>
          <option value="IN">IN</option>
          <option value="UK">UK</option>
          <option value="AU">AU</option>
          <option value="AE">AE</option>
        </RvSelect>
        <RvSelect value={cycleFilter} onChange={(e) => setCycleFilter(e.target.value)}>
          <option value="all">All Cycles</option>
          <option value="Monthly">Monthly</option>
          <option value="Annual">Annual</option>
        </RvSelect>
      </div>

      {/* Desktop Table */}
      <RvCard className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Organization</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Market</th>
                <th className="px-4 py-3 font-semibold">Cycle</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Renewal</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-900">{o.name}</td>
                  <td className="px-4 py-3 capitalize">{o.planId.replace("_", " ")}</td>
                  <td className="px-4 py-3">{o.market}</td>
                  <td className="px-4 py-3">{o.billingCycle}</td>
                  <td className="px-4 py-3">
                    <RvBadge
                      tone={
                        o.status === "Active"
                          ? "success"
                          : o.status === "Trial"
                          ? "blue"
                          : o.status === "Past Due"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {o.status}
                    </RvBadge>
                  </td>
                  <td className="px-4 py-3 font-semibold">${o.mrrUsd}/mo</td>
                  <td className="px-4 py-3 text-slate-500">{o.renewalDate}</td>
                  <td className="px-4 py-3 text-right">
                    <RvButton
                      size="sm"
                      variant="outline"
                      onClick={() => setSelected(o)}
                    >
                      Manage
                    </RvButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RvCard>

      {/* Mobile Cards */}
      <div className="grid gap-3 md:hidden">
        {filtered.map((o) => (
          <RvCard key={o.id} className="p-4 space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-slate-900 truncate">{o.name}</p>
                <p className="text-slate-500">
                  {o.planId.replace("_", " ")} • {o.market} • {o.billingCycle}
                </p>
              </div>
              <RvBadge
                tone={o.status === "Active" ? "success" : "warning"}
                className="shrink-0"
              >
                {o.status}
              </RvBadge>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold">${o.mrrUsd}/mo • Renews {o.renewalDate}</span>
              <RvButton size="sm" variant="outline" onClick={() => setSelected(o)}>
                Manage
              </RvButton>
            </div>
          </RvCard>
        ))}
      </div>

      <RvDrawer
        open={activeSub !== null}
        onClose={() => setSelected(null)}
        title={`Subscription — ${activeSub?.name ?? ""}`}
      >
        {activeSub && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-slate-50 p-3 space-y-1">
              <p>Status: <strong>{activeSub.status}</strong></p>
              <p>Cycle: <strong>{activeSub.billingCycle}</strong></p>
              <p>Start: <strong>{activeSub.startDate}</strong></p>
              <p>Next Renewal: <strong>{activeSub.renewalDate}</strong></p>
            </div>

            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-900">
                Change Plan (Mock)
              </label>
              <RvSelect
                value={activeSub.planId}
                onChange={(e) =>
                  changeOrgPlan(activeSub.id, e.target.value as AdminPlanId)
                }
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (${p.monthlyPriceUsd}/mo)
                  </option>
                ))}
              </RvSelect>
            </div>

            <div className="flex flex-col gap-2">
              <RvButton
                size="sm"
                variant="outline"
                onClick={() => extendOrgTrial(activeSub.id)}
              >
                Extend Trial (+14 days Mock)
              </RvButton>
              <RvButton size="sm" onClick={() => markOrgPaid(activeSub.id)}>
                Mark Mock Payment Paid
              </RvButton>
              <RvButton
                size="sm"
                variant={activeSub.status === "Cancelled" ? "primary" : "danger"}
                onClick={() =>
                  setConfirmCancel({
                    org: activeSub,
                    next:
                      activeSub.status === "Cancelled" ? "Active" : "Cancelled",
                  })
                }
              >
                {activeSub.status === "Cancelled"
                  ? "Reactivate Subscription"
                  : "Cancel Subscription"}
              </RvButton>
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-2">
              <p className="font-semibold text-slate-900">
                Mock Invoice History
              </p>
              <div className="rounded-xl border border-slate-200 p-2.5 flex justify-between">
                <span>INV-2026-11 • {activeSub.startDate}</span>
                <strong>${activeSub.mrrUsd}</strong>
              </div>
            </div>
          </div>
        )}
      </RvDrawer>

      <RvConfirmDialog
        open={confirmCancel !== null}
        onClose={() => setConfirmCancel(null)}
        onConfirm={() => {
          if (confirmCancel) {
            setOrgStatus(confirmCancel.org.id, confirmCancel.next);
          }
        }}
        title={
          confirmCancel?.next === "Cancelled"
            ? "Cancel Subscription (Mock)?"
            : "Reactivate Subscription (Mock)?"
        }
        description={`Mock billing change for ${confirmCancel?.org.name ?? ""}.`}
      />
    </div>
  );
}
