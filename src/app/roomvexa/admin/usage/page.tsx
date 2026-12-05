"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ADMIN_MONTHLY_TRENDS } from "@/lib/roomvexa-admin-mock";
import { useSuperAdmin } from "@/components/roomvexa/admin-mock-context";
import type { AdminOrganization } from "@/lib/roomvexa-admin-mock";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvCardHeader,
  RvDrawer,
  RvInput,
  RvSelect,
} from "@/components/roomvexa/ui";

export default function AdminUsagePage() {
  const { organizations, plans } = useSuperAdmin();
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [marketFilter, setMarketFilter] = useState("all");
  const [detailOrg, setDetailOrg] = useState<AdminOrganization | null>(null);

  const totalWa = organizations.reduce((s, o) => s + o.whatsappMessages, 0);
  const totalAi = organizations.reduce((s, o) => s + o.aiRequests, 0);
  const totalAiCost = organizations.reduce(
    (s, o) => s + o.aiEstimatedCostUsd,
    0
  );
  const avgCost = organizations.length > 0 ? totalAiCost / organizations.length : 0;

  const filtered = organizations.filter((o) => {
    const q = search.trim().toLowerCase();
    return (
      (!q || o.name.toLowerCase().includes(q)) &&
      (planFilter === "all" || o.planId === planFilter) &&
      (marketFilter === "all" || o.market === marketFilter)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Usage &amp; Cost Metering
          </h1>
          <p className="text-xs text-slate-500">
            Illustrative mock operational usage &amp; estimated AI/WhatsApp costs
          </p>
        </div>
        <RvBadge tone="blue">ILLUSTRATIVE MOCK COSTS</RvBadge>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <RvCard className="p-3.5">
          <p className="text-[11px] text-slate-500">Organizations</p>
          <p className="mt-1 text-xl font-bold">{organizations.length}</p>
        </RvCard>
        <RvCard className="p-3.5">
          <p className="text-[11px] text-slate-500">Active MAU (Mock)</p>
          <p className="mt-1 text-xl font-bold">1,840</p>
        </RvCard>
        <RvCard className="p-3.5">
          <p className="text-[11px] text-slate-500">WhatsApp Msgs</p>
          <p className="mt-1 text-xl font-bold text-[#1D4ED8]">
            {totalWa.toLocaleString()}
          </p>
        </RvCard>
        <RvCard className="p-3.5">
          <p className="text-[11px] text-slate-500">AI Requests</p>
          <p className="mt-1 text-xl font-bold text-[#3B82F6]">
            {totalAi.toLocaleString()}
          </p>
        </RvCard>
        <RvCard className="p-3.5">
          <p className="text-[11px] text-slate-500">Est. AI Cost</p>
          <p className="mt-1 text-xl font-bold">${totalAiCost.toFixed(2)}</p>
        </RvCard>
        <RvCard className="p-3.5">
          <p className="text-[11px] text-slate-500">Avg Cost / Org</p>
          <p className="mt-1 text-xl font-bold">${avgCost.toFixed(2)}</p>
        </RvCard>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <RvCard>
          <RvCardHeader title="AI Requests & Cost Trend (Mock)" />
          <div className="p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ADMIN_MONTHLY_TRENDS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="aiRequests"
                  stroke="#1D4ED8"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </RvCard>

        <RvCard>
          <RvCardHeader title="WhatsApp Message Volume (Mock)" />
          <div className="p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ADMIN_MONTHLY_TRENDS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="whatsapp" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </RvCard>
      </div>

      {/* Cost Breakdown */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "LLM / AI API", val: `$${totalAiCost.toFixed(2)}` },
          { label: "WhatsApp", val: "$38.50" },
          { label: "Notifications", val: "$6.20" },
          { label: "Storage", val: "$11.40" },
          { label: "Other Infra", val: "$24.00" },
        ].map((item) => (
          <RvCard key={item.label} className="p-3.5 text-xs">
            <p className="text-slate-500">{item.label}</p>
            <p className="mt-1 text-base font-bold text-slate-900">{item.val}</p>
          </RvCard>
        ))}
      </div>

      {/* Filters */}
      <div className="grid gap-2 sm:grid-cols-3">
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
        <RvSelect value={marketFilter} onChange={(e) => setMarketFilter(e.target.value)}>
          <option value="all">All Markets</option>
          <option value="IN">IN</option>
          <option value="UK">UK</option>
          <option value="AU">AU</option>
          <option value="AE">AE</option>
        </RvSelect>
      </div>

      <RvCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Organization</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">AI Requests</th>
                <th className="px-4 py-3 font-semibold">WhatsApp</th>
                <th className="px-4 py-3 font-semibold">Est. AI Cost</th>
                <th className="px-4 py-3 font-semibold">Usage %</th>
                <th className="px-4 py-3 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {o.name}
                  </td>
                  <td className="px-4 py-3 capitalize">{o.planId.replace("_", " ")}</td>
                  <td className="px-4 py-3">{o.aiRequests.toLocaleString()}</td>
                  <td className="px-4 py-3">{o.whatsappMessages.toLocaleString()}</td>
                  <td className="px-4 py-3">${o.aiEstimatedCostUsd.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <RvBadge tone={o.usagePct >= 85 ? "danger" : "blue"}>
                      {o.usagePct}% {o.usagePct >= 85 ? "• High" : ""}
                    </RvBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <RvButton
                      size="sm"
                      variant="outline"
                      onClick={() => setDetailOrg(o)}
                    >
                      Inspect
                    </RvButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RvCard>

      <RvDrawer
        open={detailOrg !== null}
        onClose={() => setDetailOrg(null)}
        title={`Usage — ${detailOrg?.name ?? ""}`}
      >
        {detailOrg && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl bg-slate-50 p-3 space-y-1.5">
              <p>AI Requests: <strong>{detailOrg.aiRequests.toLocaleString()}</strong></p>
              <p>WhatsApp Messages: <strong>{detailOrg.whatsappMessages.toLocaleString()}</strong></p>
              <p>Estimated AI Cost (Mock): <strong>${detailOrg.aiEstimatedCostUsd.toFixed(2)}</strong></p>
              <p>Quota Consumption: <strong>{detailOrg.usagePct}%</strong></p>
            </div>
          </div>
        )}
      </RvDrawer>
    </div>
  );
}
