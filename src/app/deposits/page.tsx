"use client";

import React, { useState } from "react";
import { Plus, Search, ShieldCheck } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatDateIN, formatINR } from "@/lib/utils";
import { PaymentMethod, Tenant } from "@/types/pg";
import { DepositSettlementModal } from "@/components/tenants/deposit-settlement-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";

function RecordDepositForm({ onClose }: { onClose: () => void }) {
  const { role, demoStaffId, staff, properties, tenants, recordSecurityDeposit } =
    usePGStore();
  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });
  const activeTenants = staffScope
    .filterByAssignedProperty(tenants, (t) => t.propertyId)
    .filter((t) => t.status !== "Checked Out");

  const [tenantId, setTenantId] = useState(activeTenants[0]?.id ?? "");
  const effectiveTenantId = activeTenants.some((t) => t.id === tenantId)
    ? tenantId
    : activeTenants[0]?.id ?? "";
  const [amount, setAmount] = useState("10000");
  const [date, setDate] = useState("2026-11-26");
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [description, setDescription] = useState("Security deposit received");

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const selected = activeTenants.find((t) => t.id === effectiveTenantId);
        if (!selected || !staffScope.isPropertyAssigned(selected.propertyId)) {
          return;
        }
        const ok = recordSecurityDeposit({
          tenantId: selected.id,
          amount: Number(amount),
          date,
          method,
          description,
        });
        if (ok) onClose();
      }}
    >
      <FormField label="Tenant" required>
        <Select
          value={effectiveTenantId}
          onChange={(e) => setTenantId(e.target.value)}
        >
          {activeTenants.length === 0 ? (
            <option value="">No assigned active tenants</option>
          ) : (
            activeTenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.fullName} ({t.tenantCode})
              </option>
            ))
          )}
        </Select>
      </FormField>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Amount (₹)" required>
          <Input
            type="number"
            min={1}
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
      <FormField label="Received Date" required>
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </FormField>
      <FormField label="Description">
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </FormField>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Record Deposit</Button>
      </div>
    </form>
  );
}

export default function DepositsPage() {
  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    tenants,
    properties,
    depositTransactions,
    depositSettlements,
    metrics,
    selectedPropertyId,
  } = usePGStore();

  const [tab, setTab] = useState<"balances" | "transactions" | "settlements">(
    "balances"
  );
  const [propertyFilter, setPropertyFilter] = useState<string>(
    selectedPropertyId
  );
  const [search, setSearch] = useState("");
  const [recordOpen, setRecordOpen] = useState(false);
  const [settleTarget, setSettleTarget] = useState<Tenant | null>(null);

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
  const scopedTxs = staffScope.filterByAssignedProperty(
    depositTransactions,
    (tx) => tx.propertyId
  );
  const scopedSettlements = staffScope.filterByAssignedProperty(
    depositSettlements,
    (s) => s.propertyId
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

  const propTenants = scopedTenants.filter((t) =>
    staffScope.isStaff
      ? Boolean(effectiveProp) && t.propertyId === effectiveProp
      : effectiveProp === "all"
      ? true
      : t.propertyId === effectiveProp
  );

  const filteredTenants = propTenants.filter((t) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      t.fullName.toLowerCase().includes(q) ||
      t.tenantCode.toLowerCase().includes(q)
    );
  });

  const filteredTxs = scopedTxs.filter((tx) =>
    staffScope.isStaff
      ? Boolean(effectiveProp) && tx.propertyId === effectiveProp
      : effectiveProp === "all"
      ? true
      : tx.propertyId === effectiveProp
  );

  const filteredSettlements = scopedSettlements.filter((s) =>
    staffScope.isStaff
      ? Boolean(effectiveProp) && s.propertyId === effectiveProp
      : effectiveProp === "all"
      ? true
      : s.propertyId === effectiveProp
  );

  const scopedDepositsHeld = staffScope.isStaff
    ? propTenants
        .filter((t) => t.status !== "Checked Out")
        .reduce((sum, t) => sum + t.securityDeposit, 0)
    : metrics.totalDepositsHeld;

  const activeSettleTarget =
    settleTarget && staffScope.isPropertyAssigned(settleTarget.propertyId)
      ? settleTarget
      : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Security Deposits &amp; Settlements
            </h1>
            {staffScope.isStaff && (
              <Badge variant="warning">DEMO Property Scope</Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Separate deposit accounting, itemized deductions, and checkout refunds
          </p>
        </div>
        <Button
          size="sm"
          disabled={staffScope.isStaff && scopedProperties.length === 0}
          onClick={() => setRecordOpen(true)}
        >
          <Plus className="h-4 w-4" /> Record Deposit
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Security Deposits Held</p>
            <p className="mt-1 text-xl font-bold text-[#1D4ED8]">
              {formatINR(scopedDepositsHeld)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Deposit Transactions</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {filteredTxs.length}
            </p>
          </CardContent>
        </Card>
        <Card className="col-span-2 sm:col-span-1">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Completed Settlements</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {filteredSettlements.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          {(
            [
              { id: "balances", label: "Balances" },
              { id: "transactions", label: "Transactions" },
              { id: "settlements", label: "Settlements" },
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
        <div className="flex flex-wrap items-center gap-2">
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
          {tab === "balances" && (
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                aria-label="Search tenant deposits"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tenant..."
                className="pl-9 h-9"
              />
            </div>
          )}
        </div>
      </div>

      {tab === "balances" && (
        <div className="space-y-2.5">
          {filteredTenants.map((t) => {
            const prop = properties.find((p) => p.id === t.propertyId);
            const tTxs = depositTransactions.filter(
              (tx) => tx.tenantId === t.id
            );
            const balance = Math.max(
              0,
              tTxs.reduce(
                (sum, tx) =>
                  tx.type === "Received" ? sum + tx.amount : sum - tx.amount,
                0
              )
            );
            const isSettled = depositSettlements.some(
              (s) => s.tenantId === t.id
            );

            return (
              <Card key={t.id}>
                <CardContent className="p-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {t.fullName}
                      </p>
                      <Badge variant={isSettled ? "default" : "success"}>
                        {isSettled ? "Settled" : t.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                      {t.tenantCode} • {prop?.name}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div className="text-right text-xs">
                      <p className="text-slate-500">Deposit Balance</p>
                      <p className="text-sm font-bold text-slate-900">
                        {formatINR(balance)}
                      </p>
                    </div>
                    {!isSettled && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSettleTarget(t)}
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        Settle & Checkout
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "transactions" && (
        <div className="space-y-2.5">
          {filteredTxs.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No deposit transactions"
              description="Deposit receipts, deductions, and refunds appear here."
            />
          ) : (
            filteredTxs.map((tx) => {
              const tenant = tenants.find((t) => t.id === tx.tenantId);
              return (
                <Card key={tx.id}>
                  <CardContent className="p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {tenant?.fullName ?? "Tenant"}
                        </p>
                        <Badge
                          variant={
                            tx.type === "Received"
                              ? "success"
                              : tx.type === "Refund"
                              ? "info"
                              : "warning"
                          }
                        >
                          {tx.type}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        {tx.description} • {tx.method} • {formatDateIN(tx.date)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-slate-900">
                      {tx.type === "Received" ? "+" : "-"}
                      {formatINR(tx.amount)}
                    </span>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === "settlements" && (
        <div className="space-y-2.5">
          {filteredSettlements.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No settlements yet"
              description="Completed checkout deposit settlements will be preserved here."
            />
          ) : (
            filteredSettlements.map((s) => {
              const tenant = tenants.find((t) => t.id === s.tenantId);
              return (
                <Card key={s.id}>
                  <CardContent className="p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-900">
                        {tenant?.fullName ?? "Tenant"}
                      </p>
                      <Badge variant="success">
                        Settled {formatDateIN(s.settlementDate)}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 rounded-lg bg-slate-50 p-2.5">
                      <div>
                        <span className="text-slate-500 block">Deposit</span>
                        <span className="font-semibold">
                          {formatINR(s.originalDeposit)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">
                          Outstanding Rent
                        </span>
                        <span className="font-semibold text-red-600">
                          -{formatINR(s.outstandingRent)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Deductions</span>
                        <span className="font-semibold text-red-600">
                          -{formatINR(s.totalDeductions)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">
                          {s.additionalPayable > 0
                            ? "Additional Due"
                            : "Refunded"}
                        </span>
                        <span className="font-bold text-emerald-700">
                          {formatINR(
                            s.additionalPayable > 0
                              ? s.additionalPayable
                              : s.refundableAmount
                          )}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      <Modal
        open={recordOpen}
        onClose={() => setRecordOpen(false)}
        title="Record Security Deposit"
        maxWidth="sm"
      >
        {recordOpen && <RecordDepositForm onClose={() => setRecordOpen(false)} />}
      </Modal>

      <DepositSettlementModal
        tenant={activeSettleTarget}
        onClose={() => setSettleTarget(null)}
      />
    </div>
  );
}
