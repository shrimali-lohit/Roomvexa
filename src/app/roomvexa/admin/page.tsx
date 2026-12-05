"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  Building,
  CheckCircle2,
  CreditCard,
  DollarSign,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ADMIN_MONTHLY_TRENDS } from "@/lib/roomvexa-admin-mock";
import { useSuperAdmin } from "@/components/roomvexa/admin-mock-context";
import {
  RvBadge,
  RvCard,
  RvCardHeader,
  RvUsageMeter,
} from "@/components/roomvexa/ui";

export default function SuperAdminDashboardPage() {
  const { organizations, auditLogs } = useSuperAdmin();

  const totalOrgs = organizations.length;
  const activeOrgs = organizations.filter((o) => o.status === "Active").length;
  const trialOrgs = organizations.filter((o) => o.status === "Trial").length;
  const pastDueOrgs = organizations.filter((o) => o.status === "Past Due").length;
  const totalSubs = organizations.filter(
    (o) => o.status === "Active" || o.status === "Trial" || o.status === "Past Due"
  ).length;
  const mrr = organizations.reduce((s, o) => s + o.mrrUsd, 0);
  const arr = mrr * 12;
  const aiCost = organizations.reduce((s, o) => s + o.aiEstimatedCostUsd, 0);

  const starterCount = organizations.filter((o) => o.planId === "starter").length;
  const growthCount = organizations.filter((o) => o.planId === "growth").length;
  const aiProCount = organizations.filter((o) => o.planId === "ai_pro").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            SaaS Platform Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Platform-wide metrics across all Roomvexa organizations (MOCK DATA)
          </p>
        </div>
        <RvBadge tone="navy">MOCK PLATFORM METRICS</RvBadge>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <RvCard className="p-4 bg-slate-950 text-white border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>MRR (Mock)</span>
            <DollarSign className="h-4 w-4 text-[#3B82F6]" />
          </div>
          <p className="mt-2 text-2xl font-bold">${mrr.toLocaleString()}</p>
          <p className="mt-0.5 text-[11px] text-[#BFDBFE]">
            ARR Est: ${arr.toLocaleString()}
          </p>
        </RvCard>

        <RvCard className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Orgs</span>
            <Building className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totalOrgs}</p>
          <p className="mt-0.5 text-[11px] text-emerald-700">
            {activeOrgs} Active
          </p>
        </RvCard>

        <RvCard className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Subscriptions</span>
            <CreditCard className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totalSubs}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {trialOrgs} Trial • {pastDueOrgs} Past Due
          </p>
        </RvCard>

        <RvCard className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>AI Usage Cost (Mock)</span>
            <Activity className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            ${aiCost.toFixed(2)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Illustrative monthly</p>
        </RvCard>

        <RvCard className="p-4">
          <p className="text-xs text-slate-500">Active Organizations</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">{activeOrgs}</p>
        </RvCard>
        <RvCard className="p-4">
          <p className="text-xs text-slate-500">Trial Organizations</p>
          <p className="mt-1 text-xl font-bold text-[#1D4ED8]">{trialOrgs}</p>
        </RvCard>
        <RvCard className="p-4">
          <p className="text-xs text-slate-500">Past-Due Subscriptions</p>
          <p className="mt-1 text-xl font-bold text-rose-700">{pastDueOrgs}</p>
        </RvCard>
        <RvCard className="p-4">
          <p className="text-xs text-slate-500">ARR Estimate (Mock)</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            ${arr.toLocaleString()}
          </p>
        </RvCard>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <RvCard>
          <RvCardHeader
            title="Revenue Overview (Mock MRR)"
            description="Monthly recurring revenue trend (USD)"
            action={<TrendingUp className="h-4 w-4 text-emerald-600" />}
          />
          <div className="p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ADMIN_MONTHLY_TRENDS}>
                <defs>
                  <linearGradient id="saMrrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1D4ED8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#1D4ED8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="mrr"
                  stroke="#1D4ED8"
                  strokeWidth={2}
                  fill="url(#saMrrGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </RvCard>

        <RvCard>
          <RvCardHeader
            title="Organization Growth (Mock)"
            description="New organizations onboarded per month"
          />
          <div className="p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ADMIN_MONTHLY_TRENDS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="newOrgs" fill="#0f172a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </RvCard>
      </div>

      {/* Distribution, Recent Activity, Platform Health */}
      <div className="grid gap-4 lg:grid-cols-3">
        <RvCard>
          <RvCardHeader title="Subscription Distribution" />
          <div className="p-4 space-y-4">
            <RvUsageMeter label="Starter" used={starterCount} limit={totalOrgs} />
            <RvUsageMeter label="Growth" used={growthCount} limit={totalOrgs} />
            <RvUsageMeter label="AI Pro" used={aiProCount} limit={totalOrgs} />
          </div>
        </RvCard>

        <RvCard>
          <RvCardHeader
            title="Recent Platform Activity"
            action={
              <Link
                href="/roomvexa/admin/support"
                className="text-xs font-medium text-[#1D4ED8] hover:underline"
              >
                Audit Log
              </Link>
            }
          />
          <div className="divide-y divide-slate-100">
            {auditLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="px-4 py-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    {log.action}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {log.timestamp}
                  </span>
                </div>
                <p className="mt-0.5 text-slate-500 line-clamp-1">
                  {log.summary}
                </p>
              </div>
            ))}
          </div>
        </RvCard>

        <RvCard>
          <RvCardHeader
            title="Platform Health (Mock)"
            action={<ShieldAlert className="h-4 w-4 text-slate-400" />}
          />
          <div className="divide-y divide-slate-100 text-xs">
            {[
              { name: "Core Platform API", status: "Operational" },
              { name: "Notification Service", status: "Operational" },
              { name: "WhatsApp Gateway", status: "Mock Mode" },
              { name: "AI Copilot Services", status: "Mock Mode" },
              { name: "Payment Webhooks", status: "Mock Mode" },
            ].map((svc) => (
              <div
                key={svc.name}
                className="flex items-center justify-between px-4 py-2.5"
              >
                <span className="font-medium text-slate-700">{svc.name}</span>
                <RvBadge
                  tone={svc.status === "Operational" ? "success" : "blue"}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {svc.status}
                </RvBadge>
              </div>
            ))}
          </div>
        </RvCard>
      </div>
    </div>
  );
}
