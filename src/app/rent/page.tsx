"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  IndianRupee,
  Plus,
  Search,
} from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatDateIN, formatINR } from "@/lib/utils";
import { PaymentMethod, RentRecord } from "@/types/pg";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";

function CollectRentRecordForm({
  record,
  tenantName,
  onClose,
}: {
  record: RentRecord;
  tenantName: string;
  onClose: () => void;
}) {
  const { collectRent } = usePGStore();
  const outstanding = Math.max(0, record.expectedAmount - record.paidAmount);
  const [amount, setAmount] = useState(String(outstanding));
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [date, setDate] = useState("2026-11-26");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const ok = collectRent({
          tenantId: record.tenantId,
          rentRecordId: record.id,
          amount: Number(amount),
          method,
          date,
          referenceNumber: referenceNumber.trim() || undefined,
          notes: notes.trim() || undefined,
        });
        if (ok) onClose();
      }}
    >
      <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
        <div className="flex justify-between">
          <span className="text-slate-500">Tenant</span>
          <span className="font-semibold text-slate-900">{tenantName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Billing Month</span>
          <span className="font-medium text-slate-900">{record.billingMonth}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Outstanding Balance</span>
          <span className="font-bold text-amber-700">
            {formatINR(outstanding)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Amount (₹)" required>
          <Input
            type="number"
            min={1}
            max={outstanding}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </FormField>
        <FormField label="Method" required>
          <Select
            value={method}
            onChange={(e) => setMethod(e.target.value as PaymentMethod)}
          >
            <option value="UPI">UPI</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Other">Other</option>
          </Select>
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Payment Date" required>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </FormField>
        <FormField label="Reference No.">
          <Input
            value={referenceNumber}
            onChange={(e) => setReferenceNumber(e.target.value)}
            placeholder="UTR / UPI ref"
          />
        </FormField>
      </div>

      <FormField label="Notes (Optional)">
        <Input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Partial / Full payment note"
        />
      </FormField>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Confirm Payment</Button>
      </div>
    </form>
  );
}

export default function RentPage() {
  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    rentRecords,
    tenants,
    properties,
    rooms,
    beds,
    selectedPropertyId,
    generateMonthlyRent,
  } = usePGStore();

  const [billingMonth, setBillingMonth] = useState("2026-11");
  const [propertyFilter, setPropertyFilter] = useState<string>(
    selectedPropertyId
  );
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [collectTarget, setCollectTarget] = useState<RentRecord | null>(null);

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
  const scopedRentRecords = staffScope.filterByAssignedProperty(
    rentRecords,
    (r) => r.propertyId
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

  const monthRecords = scopedRentRecords
    .filter((r) => r.billingMonth === billingMonth)
    .filter((r) =>
      staffScope.isStaff
        ? Boolean(effectiveProp) && r.propertyId === effectiveProp
        : effectiveProp === "all"
        ? true
        : r.propertyId === effectiveProp
    );

  const filteredRecords = monthRecords
    .filter((r) => (statusFilter === "all" ? true : r.status === statusFilter))
    .filter((r) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      const tenant = scopedTenants.find((t) => t.id === r.tenantId);
      return (
        tenant?.fullName.toLowerCase().includes(q) ||
        tenant?.tenantCode.toLowerCase().includes(q) ||
        tenant?.phone.toLowerCase().includes(q)
      );
    });

  const totalExpected = monthRecords.reduce((s, r) => s + r.expectedAmount, 0);
  const totalCollected = monthRecords.reduce((s, r) => s + r.paidAmount, 0);
  const totalPending = monthRecords.reduce(
    (s, r) => s + Math.max(0, r.expectedAmount - r.paidAmount),
    0
  );
  const totalOverdue = monthRecords
    .filter((r) => r.status === "Overdue")
    .reduce((s, r) => s + Math.max(0, r.expectedAmount - r.paidAmount), 0);

  const badgeVariant = (status: RentRecord["status"]) => {
    if (status === "Paid") return "success";
    if (status === "Partially Paid") return "warning";
    if (status === "Overdue") return "destructive";
    return "default";
  };

  const targetTenant = collectTarget
    ? scopedTenants.find((t) => t.id === collectTarget.tenantId)
    : null;

  const handleGenerateMonthlyRent = () => {
    if (staffScope.isStaff && !staffScope.isPropertyAssigned(effectiveProp)) {
      return;
    }
    generateMonthlyRent(billingMonth, effectiveProp);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Rent Management
            </h1>
            {staffScope.isStaff && (
              <Badge variant="warning">DEMO Property Scope</Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Generate monthly rent bills, track dues &amp; overdue balances, and record full or partial payments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/payments"
            className={buttonVariants({ size: "sm", variant: "outline" })}
          >
            Payments Ledger
          </Link>
          <Button
            size="sm"
            disabled={staffScope.isStaff && scopedProperties.length === 0}
            onClick={handleGenerateMonthlyRent}
          >
            <Plus className="h-4 w-4" />
            Generate Monthly Rent
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Expected ({billingMonth})</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {formatINR(totalExpected)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Collected</p>
            <p className="mt-1 text-xl font-bold text-emerald-700">
              {formatINR(totalCollected)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Pending Balance</p>
            <p className="mt-1 text-xl font-bold text-amber-600">
              {formatINR(totalPending)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Overdue</p>
            <p className="mt-1 text-xl font-bold text-red-600">
              {formatINR(totalOverdue)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search rent records"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tenant name or code..."
            className="pl-9 h-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Input
            aria-label="Billing month"
            type="month"
            value={billingMonth}
            onChange={(e) => setBillingMonth(e.target.value)}
            className="h-9 w-40"
          />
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
            aria-label="Filter by rent status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 w-40"
          >
            <option value="all">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </Select>
        </div>
      </div>

      {/* Rent Records */}
      {staffScope.isStaff && scopedProperties.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No assigned properties"
          description="No properties are assigned to your active demo staff profile."
        />
      ) : filteredRecords.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title={`No rent records for ${billingMonth}`}
          description="Click 'Generate Monthly Rent' to create rent bills for active tenants in this month."
          action={
            <Button
              size="sm"
              disabled={staffScope.isStaff && scopedProperties.length === 0}
              onClick={handleGenerateMonthlyRent}
            >
              <Plus className="h-4 w-4" /> Generate Monthly Rent
            </Button>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filteredRecords.map((r) => {
            const tenant = scopedTenants.find((t) => t.id === r.tenantId);
            const prop = scopedProperties.find((p) => p.id === r.propertyId);
            const room = rooms.find((rm) => rm.id === r.roomId);
            const bed = beds.find((b) => b.id === r.bedId);
            const balance = Math.max(0, r.expectedAmount - r.paidAmount);

            return (
              <Card key={r.id}>
                <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {tenant?.fullName ?? "Tenant"}
                      </p>
                      <Badge variant={badgeVariant(r.status)}>{r.status}</Badge>
                      <span className="text-[11px] font-mono text-slate-400">
                        {tenant?.tenantCode}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {prop?.name} • Room {room?.roomNumber ?? "—"} (
                      {bed?.label ?? "—"}) • Due {formatDateIN(r.dueDate)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-xs text-right">
                      <p className="text-slate-500">
                        Paid {formatINR(r.paidAmount)} /{" "}
                        {formatINR(r.expectedAmount)}
                      </p>
                      <p className="font-bold text-slate-900">
                        Balance: {formatINR(balance)}
                      </p>
                    </div>
                    {balance > 0 && (
                      <Button
                        size="sm"
                        onClick={() => setCollectTarget(r)}
                      >
                        <IndianRupee className="h-3.5 w-3.5" /> Record Payment
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(collectTarget)}
        onClose={() => setCollectTarget(null)}
        title="Record Rent Payment"
        description="Supports full and multiple partial payments"
        maxWidth="sm"
      >
        {collectTarget && (
          <CollectRentRecordForm
            key={collectTarget.id}
            record={collectTarget}
            tenantName={targetTenant?.fullName ?? "Tenant"}
            onClose={() => setCollectTarget(null)}
          />
        )}
      </Modal>
    </div>
  );
}
