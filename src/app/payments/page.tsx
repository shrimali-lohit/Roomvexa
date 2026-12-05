"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileText, IndianRupee, Plus, Search } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatDateIN, formatINR } from "@/lib/utils";
import { QuickActionModals } from "@/components/dashboard/quick-action-modals";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { DashboardSkeleton } from "@/components/ui/skeleton";

export default function PaymentsPage() {
  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    payments,
    tenants,
    properties,
    selectedPropertyId,
  } = usePGStore();

  const [search, setSearch] = useState("");
  const [propertyFilter, setPropertyFilter] = useState<string>(
    selectedPropertyId
  );
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [collectOpen, setCollectOpen] = useState(false);

  if (!hydrated) {
    return <DashboardSkeleton />;
  }

  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });
  const scopedProperties = staffScope.scopedProperties;
  const scopedTenants = staffScope.filterByAssignedProperty(
    tenants,
    (t) => t.propertyId
  );
  const scopedPayments = staffScope.filterByAssignedProperty(
    payments,
    (p) => p.propertyId
  );

  const effectiveProp = staffScope.isStaff
    ? staffScope.isPropertyAssigned(propertyFilter)
      ? propertyFilter
      : staffScope.isPropertyAssigned(selectedPropertyId)
      ? selectedPropertyId
      : scopedProperties[0]?.id ?? ""
    : propertyFilter !== "all"
    ? propertyFilter
    : selectedPropertyId;

  const list = scopedPayments
    .filter((p) =>
      staffScope.isStaff
        ? Boolean(effectiveProp) && p.propertyId === effectiveProp
        : effectiveProp === "all"
        ? true
        : p.propertyId === effectiveProp
    )
    .filter((p) => (methodFilter === "all" ? true : p.method === methodFilter))
    .filter((p) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      const tenant = scopedTenants.find((t) => t.id === p.tenantId);
      return (
        p.receiptNo.toLowerCase().includes(q) ||
        tenant?.fullName.toLowerCase().includes(q) ||
        (p.referenceNumber ?? "").toLowerCase().includes(q)
      );
    });

  const totalShown = list.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Payments Ledger
            </h1>
            <Badge variant="success">{formatINR(totalShown)}</Badge>
            {staffScope.isStaff && (
              <Badge variant="warning">DEMO Property Scope</Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Transaction history, partial payments, and printable receipts
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/rent"
            className={buttonVariants({ size: "sm", variant: "outline" })}
          >
            Monthly Rent Bills
          </Link>
          <Button
            size="sm"
            disabled={staffScope.isStaff && scopedProperties.length === 0}
            onClick={() => setCollectOpen(true)}
          >
            <Plus className="h-4 w-4" /> Record Payment
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search payments"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tenant, receipt no, reference..."
            className="pl-9 h-9"
          />
        </div>
        <div className="flex gap-2">
          <Select
            aria-label="Filter by property"
            value={effectiveProp}
            onChange={(e) => setPropertyFilter(e.target.value)}
            disabled={staffScope.isStaff && scopedProperties.length === 0}
            className="h-9 w-44"
          >
            {!staffScope.isStaff && (
              <option value="all">All Properties</option>
            )}
            {scopedProperties.length === 0 ? (
              <option value="">No assigned properties</option>
            ) : (
              scopedProperties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))
            )}
          </Select>
          <Select
            aria-label="Filter by payment method"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="h-9 w-40"
          >
            <option value="all">All Methods</option>
            <option value="UPI">UPI</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Other">Other</option>
          </Select>
        </div>
      </div>

      {/* Payments List */}
      {staffScope.isStaff && scopedProperties.length === 0 ? (
        <EmptyState
          icon={IndianRupee}
          title="No assigned properties"
          description="No properties are assigned to your active demo staff profile."
        />
      ) : list.length === 0 ? (
        <EmptyState
          icon={IndianRupee}
          title="No payment transactions found"
          description="Try clearing filters or record a new rent payment."
        />
      ) : (
        <div className="space-y-2.5">
          {list.map((p) => {
            const tenant = scopedTenants.find((t) => t.id === p.tenantId);
            const prop = scopedProperties.find((pr) => pr.id === p.propertyId);
            return (
              <Card key={p.id}>
                <CardContent className="p-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {tenant?.fullName ?? "Tenant"}
                      </p>
                      <Badge>{p.method}</Badge>
                      <span className="text-xs font-mono text-slate-400">
                        {p.receiptNo}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {prop?.name} • {p.monthFor} • {formatDateIN(p.date)}
                      {p.referenceNumber ? ` • Ref: ${p.referenceNumber}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-700">
                        +{formatINR(p.amount)}
                      </p>
                      {p.remainingBalance !== undefined && (
                        <p className="text-[11px] text-slate-500">
                          Bal after: {formatINR(p.remainingBalance)}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/payments/${p.id}`}
                      className={buttonVariants({
                        size: "sm",
                        variant: "outline",
                      })}
                    >
                      <FileText className="h-3.5 w-3.5" /> Receipt
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <QuickActionModals
        activeAction={collectOpen ? "collect_rent" : null}
        onClose={() => setCollectOpen(false)}
      />
    </div>
  );
}
