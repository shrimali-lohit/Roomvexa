"use client";

import React, { useState } from "react";
import { Building, Copy, Search } from "lucide-react";
import {
  useSuperAdmin,
} from "@/components/roomvexa/admin-mock-context";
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

export default function AdminOrganizationsPage() {
  const { organizations, plans, setOrgStatus, changeOrgPlan } = useSuperAdmin();
  const [search, setSearch] = useState("");
  const [marketFilter, setMarketFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrg, setSelectedOrg] = useState<AdminOrganization | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    org: AdminOrganization;
    nextStatus: "Suspended" | "Active";
  } | null>(null);

  const filtered = organizations.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      o.name.toLowerCase().includes(q) ||
      o.ownerName.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q);
    const matchMarket = marketFilter === "all" || o.market === marketFilter;
    const matchPlan = planFilter === "all" || o.planId === planFilter;
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    return matchSearch && matchMarket && matchPlan && matchStatus;
  });

  const activeOrg = selectedOrg
    ? organizations.find((o) => o.id === selectedOrg.id) ?? selectedOrg
    : null;

  const statusTone = (s: AdminOrganization["status"]) =>
    s === "Active"
      ? "success"
      : s === "Trial"
      ? "blue"
      : s === "Past Due"
      ? "warning"
      : "danger";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Organizations</h1>
          <p className="text-xs text-slate-500">
            {filtered.length} of {organizations.length} customer organizations (Mock)
          </p>
        </div>
        <RvBadge tone="navy">MOCK DIRECTORY</RvBadge>
      </div>

      {/* Filters */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <RvInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search org, owner, email..."
            className="pl-9"
          />
        </div>
        <RvSelect
          aria-label="Filter by market"
          value={marketFilter}
          onChange={(e) => setMarketFilter(e.target.value)}
        >
          <option value="all">All Markets</option>
          <option value="IN">India (IN)</option>
          <option value="UK">United Kingdom (UK)</option>
          <option value="AU">Australia (AU)</option>
          <option value="AE">UAE (AE)</option>
        </RvSelect>
        <RvSelect
          aria-label="Filter by plan"
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
        >
          <option value="all">All Plans</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </RvSelect>
        <RvSelect
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Trial">Trial</option>
          <option value="Past Due">Past Due</option>
          <option value="Suspended">Suspended</option>
          <option value="Cancelled">Cancelled</option>
        </RvSelect>
      </div>

      {/* Desktop Table */}
      <RvCard className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Organization</th>
                <th className="px-4 py-3 font-semibold">Owner</th>
                <th className="px-4 py-3 font-semibold">Market</th>
                <th className="px-4 py-3 font-semibold">Props / Beds</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Created</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((org) => (
                <tr key={org.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {org.name}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{org.ownerName}</p>
                    <p className="text-[11px] text-slate-500">{org.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <RvBadge tone="blue">{org.market}</RvBadge>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {org.propertiesCount} / {org.totalBeds}
                  </td>
                  <td className="px-4 py-3 capitalize font-medium text-slate-800">
                    {org.planId.replace("_", " ")}
                  </td>
                  <td className="px-4 py-3">
                    <RvBadge tone={statusTone(org.status)}>{org.status}</RvBadge>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{org.createdDate}</td>
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    <RvButton
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedOrg(org)}
                    >
                      Details
                    </RvButton>
                    {org.status === "Suspended" ? (
                      <RvButton
                        size="sm"
                        onClick={() =>
                          setConfirmAction({ org, nextStatus: "Active" })
                        }
                      >
                        Reactivate
                      </RvButton>
                    ) : (
                      <RvButton
                        size="sm"
                        variant="danger"
                        onClick={() =>
                          setConfirmAction({ org, nextStatus: "Suspended" })
                        }
                      >
                        Suspend
                      </RvButton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RvCard>

      {/* Mobile Cards */}
      <div className="grid gap-3 md:hidden">
        {filtered.map((org) => (
          <RvCard key={org.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 truncate flex items-center gap-1.5">
                  <Building className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                  <span className="truncate">{org.name}</span>
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {org.ownerName} • {org.market}
                </p>
              </div>
              <RvBadge tone={statusTone(org.status)} className="shrink-0">
                {org.status}
              </RvBadge>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5">
              <span>{org.propertiesCount} props • {org.totalBeds} beds</span>
              <span className="font-semibold capitalize">
                {org.planId.replace("_", " ")}
              </span>
            </div>
            <div className="flex gap-2">
              <RvButton
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => setSelectedOrg(org)}
              >
                Details
              </RvButton>
              <RvButton
                size="sm"
                variant={org.status === "Suspended" ? "primary" : "danger"}
                className="flex-1"
                onClick={() =>
                  setConfirmAction({
                    org,
                    nextStatus:
                      org.status === "Suspended" ? "Active" : "Suspended",
                  })
                }
              >
                {org.status === "Suspended" ? "Reactivate" : "Suspend"}
              </RvButton>
            </div>
          </RvCard>
        ))}
      </div>

      {/* Detail Drawer */}
      <RvDrawer
        open={activeOrg !== null}
        onClose={() => setSelectedOrg(null)}
        title={activeOrg?.name ?? "Organization Details"}
      >
        {activeOrg && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">ID: {activeOrg.id}</span>
              <RvButton
                size="sm"
                variant="outline"
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    navigator.clipboard.writeText(activeOrg.id).catch(() => {});
                  }
                }}
              >
                <Copy className="h-3.5 w-3.5" />
                Copy ID
              </RvButton>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 space-y-1.5">
              <p>
                Owner: <strong>{activeOrg.ownerName}</strong> ({activeOrg.email})
              </p>
              <p>
                Market: <strong>{activeOrg.market}</strong> • Created:{" "}
                <strong>{activeOrg.createdDate}</strong>
              </p>
              <p>
                Inventory:{" "}
                <strong>
                  {activeOrg.propertiesCount} properties • {activeOrg.totalBeds}{" "}
                  beds ({activeOrg.occupancyPct}% occupied)
                </strong>
              </p>
              <p>
                Subscription:{" "}
                <strong className="capitalize">
                  {activeOrg.planId.replace("_", " ")} ({activeOrg.status})
                </strong>
              </p>
            </div>

            <div className="space-y-2">
              <label className="block font-semibold text-slate-900">
                Change Mock Plan
              </label>
              <RvSelect
                value={activeOrg.planId}
                onChange={(e) =>
                  changeOrgPlan(activeOrg.id, e.target.value as AdminPlanId)
                }
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (${p.monthlyPriceUsd}/mo)
                  </option>
                ))}
              </RvSelect>
            </div>

            <div className="pt-2">
              <RvButton
                size="sm"
                variant={activeOrg.status === "Suspended" ? "primary" : "danger"}
                className="w-full"
                onClick={() =>
                  setConfirmAction({
                    org: activeOrg,
                    nextStatus:
                      activeOrg.status === "Suspended" ? "Active" : "Suspended",
                  })
                }
              >
                {activeOrg.status === "Suspended"
                  ? "Reactivate Organization (Mock)"
                  : "Suspend Organization (Mock)"}
              </RvButton>
            </div>
          </div>
        )}
      </RvDrawer>

      <RvConfirmDialog
        open={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction) {
            setOrgStatus(confirmAction.org.id, confirmAction.nextStatus);
          }
        }}
        title={
          confirmAction?.nextStatus === "Suspended"
            ? "Suspend Organization (Mock)?"
            : "Reactivate Organization (Mock)?"
        }
        description={`This updates mock state only for ${confirmAction?.org.name ?? ""}.`}
        confirmLabel={
          confirmAction?.nextStatus === "Suspended" ? "Suspend" : "Reactivate"
        }
      />
    </div>
  );
}
