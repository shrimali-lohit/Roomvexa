"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { usePGStore } from "@/context/pg-store";
import { OwnerOnlyGuard } from "@/components/auth/owner-only-guard";
import { formatDateIN, formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";

type ReportTab = "overview" | "rent" | "occupancy" | "expenses" | "payments";

function ReportsContent() {
  const {
    properties,
    rooms,
    beds,
    tenants,
    rentRecords,
    payments,
    expenses,
    selectedPropertyId,
    pushToast,
  } = usePGStore();

  const [tab, setTab] = useState<ReportTab>("overview");
  const [propertyFilter, setPropertyFilter] = useState<string>(
    selectedPropertyId
  );
  const [billingMonth, setBillingMonth] = useState("2026-11");

  const effectiveProp =
    propertyFilter !== "all" ? propertyFilter : selectedPropertyId;

  const visibleProps =
    effectiveProp === "all"
      ? properties
      : properties.filter((p) => p.id === effectiveProp);

  const fRents = rentRecords.filter(
    (r) =>
      r.billingMonth === billingMonth &&
      (effectiveProp === "all" || r.propertyId === effectiveProp)
  );
  const fExpenses = expenses.filter(
    (e) =>
      (!billingMonth || e.date.startsWith(billingMonth)) &&
      (effectiveProp === "all" || e.propertyId === effectiveProp)
  );
  const fPayments = payments.filter(
    (p) =>
      (!billingMonth || p.date.startsWith(billingMonth)) &&
      (effectiveProp === "all" || p.propertyId === effectiveProp)
  );
  const fBeds = beds.filter(
    (b) => effectiveProp === "all" || b.propertyId === effectiveProp
  );

  const rentExpected = fRents.reduce((s, r) => s + r.expectedAmount, 0);
  const rentCollected = fRents.reduce((s, r) => s + r.paidAmount, 0);
  const rentPending = fRents.reduce(
    (s, r) => s + Math.max(0, r.expectedAmount - r.paidAmount),
    0
  );
  const overdueRent = fRents
    .filter((r) => r.status === "Overdue")
    .reduce((s, r) => s + Math.max(0, r.expectedAmount - r.paidAmount), 0);
  const totalExpenses = fExpenses.reduce((s, e) => s + e.amount, 0);
  const surplus = rentCollected - totalExpenses;

  const propertyPerfData = visibleProps.map((p) => {
    const pRents = fRents.filter((r) => r.propertyId === p.id);
    const expected = pRents.reduce((s, r) => s + r.expectedAmount, 0);
    const collected = pRents.reduce((s, r) => s + r.paidAmount, 0);
    const exp = fExpenses
      .filter((e) => e.propertyId === p.id)
      .reduce((s, e) => s + e.amount, 0);
    const pBeds = beds.filter((b) => b.propertyId === p.id);
    const occ = pBeds.filter((b) => b.status === "Occupied").length;
    const occRate = pBeds.length ? Math.round((occ / pBeds.length) * 100) : 0;
    return {
      id: p.id,
      name: p.name,
      shortName: p.name.split(" ").slice(0, 2).join(" "),
      expected,
      collected,
      expenses: exp,
      surplus: collected - exp,
      occ,
      totalBeds: pBeds.length,
      vacant: pBeds.filter((b) => b.status === "Vacant").length,
      occRate,
    };
  });

  const downloadCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const escapeCell = (v: string | number) =>
      `"${String(v).replace(/"/g, '""')}"`;
    const csv = [
      headers.map(escapeCell).join(","),
      ...rows.map((r) => r.map(escapeCell).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: "CSV exported",
      description: `Downloaded ${filename}`,
      variant: "success",
    });
  };

  const handleExportCurrentTab = () => {
    if (tab === "rent") {
      downloadCSV(
        `rent-report-${billingMonth}.csv`,
        ["Tenant", "Code", "Property", "Due Date", "Expected", "Paid", "Balance", "Status"],
        fRents.map((r) => {
          const t = tenants.find((x) => x.id === r.tenantId);
          const p = properties.find((x) => x.id === r.propertyId);
          return [
            t?.fullName ?? "",
            t?.tenantCode ?? "",
            p?.name ?? "",
            r.dueDate,
            r.expectedAmount,
            r.paidAmount,
            Math.max(0, r.expectedAmount - r.paidAmount),
            r.status,
          ];
        })
      );
      return;
    }
    if (tab === "expenses") {
      downloadCSV(
        `expenses-report-${billingMonth}.csv`,
        ["Date", "Property", "Category", "Vendor", "Mode", "Amount", "Notes"],
        fExpenses.map((e) => {
          const p = properties.find((x) => x.id === e.propertyId);
          return [
            e.date,
            p?.name ?? "",
            e.category,
            e.vendorName ?? "",
            e.paymentMode,
            e.amount,
            e.notes,
          ];
        })
      );
      return;
    }
    if (tab === "payments") {
      downloadCSV(
        `payments-report-${billingMonth}.csv`,
        ["Receipt No", "Date", "Tenant", "Property", "Method", "Reference", "Amount"],
        fPayments.map((pay) => {
          const t = tenants.find((x) => x.id === pay.tenantId);
          const p = properties.find((x) => x.id === pay.propertyId);
          return [
            pay.receiptNo,
            pay.date,
            t?.fullName ?? "",
            p?.name ?? "",
            pay.method,
            pay.referenceNumber ?? "",
            pay.amount,
          ];
        })
      );
      return;
    }
    downloadCSV(
      `property-performance-${billingMonth}.csv`,
      ["Property", "Total Beds", "Occupied", "Vacant", "Occupancy %", "Expected", "Collected", "Expenses", "Surplus"],
      propertyPerfData.map((d) => [
        d.name,
        d.totalBeds,
        d.occ,
        d.vacant,
        `${d.occRate}%`,
        d.expected,
        d.collected,
        d.expenses,
        d.surplus,
      ])
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports & Analytics"
        description="Rent collection, occupancy, expenses, property P&L, and CSV exports"
        actions={
          <Button size="sm" variant="outline" onClick={handleExportCurrentTab}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <Input
          aria-label="Report billing month"
          type="month"
          value={billingMonth}
          onChange={(e) => setBillingMonth(e.target.value)}
          className="h-9 w-40"
        />
        <Select
          aria-label="Filter report property"
          value={propertyFilter}
          onChange={(e) => setPropertyFilter(e.target.value)}
          className="h-9 w-48"
        >
          <option value="all">All Properties</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>

        <div className="flex flex-wrap gap-1.5 ml-auto">
          {(
            [
              { id: "overview", label: "Property P&L" },
              { id: "rent", label: "Rent & Overdue" },
              { id: "occupancy", label: "Occupancy" },
              { id: "expenses", label: "Expenses" },
              { id: "payments", label: "Payments" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
                tab === t.id
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Expected Rent", value: formatINR(rentExpected) },
          { label: "Collected Rent", value: formatINR(rentCollected) },
          { label: "Pending Rent", value: formatINR(rentPending) },
          { label: "Overdue Rent", value: formatINR(overdueRent) },
          { label: "Expenses", value: formatINR(totalExpenses) },
          { label: "Est. Surplus", value: formatINR(surplus) },
        ].map((c) => (
          <Card key={c.label}>
            <CardContent className="p-3.5">
              <p className="text-[11px] text-slate-500">{c.label}</p>
              <p className="mt-1 text-base font-bold text-slate-900">{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">
                Property Financial Comparison ({billingMonth})
              </CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={propertyPerfData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="shortName" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <Tooltip formatter={(v) => formatINR(Number(v ?? 0))} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="expected" name="Expected" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="collected" name="Collected" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#64748b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {propertyPerfData.map((d) => (
              <Card key={d.id}>
                <CardContent className="p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-900">{d.name}</p>
                    <Badge variant="success">{d.occRate}% Occ</Badge>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Collected / Expected</span>
                    <span className="font-medium text-slate-900">
                      {formatINR(d.collected)} / {formatINR(d.expected)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Expenses</span>
                    <span className="font-medium text-slate-900">
                      {formatINR(d.expenses)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-1.5">
                    <span className="font-medium text-slate-700">Surplus</span>
                    <span className="font-bold text-emerald-700">
                      {formatINR(d.surplus)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "rent" && (
        <div className="space-y-2">
          {fRents.map((r) => {
            const t = tenants.find((x) => x.id === r.tenantId);
            const bal = Math.max(0, r.expectedAmount - r.paidAmount);
            return (
              <Card key={r.id}>
                <CardContent className="p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">{t?.fullName}</p>
                    <p className="text-slate-500">
                      Due {formatDateIN(r.dueDate)} • Paid {formatINR(r.paidAmount)} /{" "}
                      {formatINR(r.expectedAmount)}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={
                        r.status === "Paid"
                          ? "success"
                          : r.status === "Overdue"
                          ? "destructive"
                          : "warning"
                      }
                    >
                      {r.status}
                    </Badge>
                    <p className="mt-1 font-bold">Bal: {formatINR(bal)}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "occupancy" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {propertyPerfData.map((d) => {
            const pRooms = rooms.filter((r) => r.propertyId === d.id);
            return (
              <Card key={d.id}>
                <CardContent className="p-4 space-y-1.5 text-xs">
                  <p className="text-sm font-semibold text-slate-900">{d.name}</p>
                  <p className="text-slate-600">Rooms: {pRooms.length}</p>
                  <p className="text-slate-600">
                    Beds: {d.occ} Occupied • {d.vacant} Vacant • {d.totalBeds} Total
                  </p>
                  <p className="font-bold text-emerald-700">
                    Occupancy: {d.occRate}% ({fBeds.length} total filtered beds)
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "expenses" && (
        <div className="space-y-2">
          {fExpenses.map((e) => (
            <Card key={e.id}>
              <CardContent className="p-3.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{e.category}</p>
                  <p className="text-slate-500">
                    {formatDateIN(e.date)} • {e.paymentMode} • {e.notes}
                  </p>
                </div>
                <span className="font-bold text-slate-900">
                  {formatINR(e.amount)}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === "payments" && (
        <div className="space-y-2">
          {fPayments.map((pay) => {
            const t = tenants.find((x) => x.id === pay.tenantId);
            return (
              <Card key={pay.id}>
                <CardContent className="p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {t?.fullName} • {pay.receiptNo}
                    </p>
                    <p className="text-slate-500">
                      {formatDateIN(pay.date)} • {pay.method}
                    </p>
                  </div>
                  <span className="font-bold text-emerald-700">
                    +{formatINR(pay.amount)}
                  </span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ReportsPage() {
  return (
    <OwnerOnlyGuard>
      <ReportsContent />
    </OwnerOnlyGuard>
  );
}
