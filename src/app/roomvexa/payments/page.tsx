"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  Info,
  Receipt,
  Send,
  Wallet,
} from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import type { MockResident } from "@/lib/roomvexa-mock";
import {
  RvBadge,
  RvButton,
  RvDrawer,
  RvEmptyState,
  RvSelect,
} from "@/components/roomvexa/ui";

function getCurrentMonthKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month || month < 1 || month > 12) return monthKey;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
}

function buildMonthOptions(paymentDates: string[], currentKey: string): string[] {
  const set = new Set<string>([currentKey]);
  const [cy, cm] = currentKey.split("-").map(Number);
  if (cy && cm) {
    for (let offset = -5; offset <= 1; offset += 1) {
      const d = new Date(cy, cm - 1 + offset, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      set.add(key);
    }
  }
  for (const dateStr of paymentDates) {
    if (typeof dateStr === "string" && /^\d{4}-\d{2}/.test(dateStr)) {
      set.add(dateStr.slice(0, 7));
    }
  }
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}

type ActiveDrawer = "collect" | "reminder" | "ledger" | null;

export default function RoomvexaPaymentsPage() {
  const {
    market,
    selectedPropertyId,
    properties,
    residents,
    payments,
    formatMoney,
    collectMockRent,
  } = useRoomvexa();

  const currentMonthKey = useMemo(() => getCurrentMonthKey(), []);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>(null);
  const [selectedResidentId, setSelectedResidentId] = useState<string>("");
  const [collectMethod, setCollectMethod] = useState<string>("UPI / Instant");
  const [ledgerResidentFilter, setLedgerResidentFilter] =
    useState<MockResident | null>(null);
  const [uiError, setUiError] = useState<string | null>(null);

  const isDataReady = Array.isArray(residents) && Array.isArray(payments);

  const scopedResidents = useMemo(() => {
    if (!isDataReady) return [];
    return selectedPropertyId === "all"
      ? residents
      : residents.filter((r) => r.propertyId === selectedPropertyId);
  }, [isDataReady, residents, selectedPropertyId]);

  const scopedPayments = useMemo(() => {
    if (!isDataReady) return [];
    return selectedPropertyId === "all"
      ? payments
      : payments.filter((p) => p.propertyId === selectedPropertyId);
  }, [isDataReady, payments, selectedPropertyId]);

  const monthOptions = useMemo(
    () =>
      buildMonthOptions(
        scopedPayments.map((p) => p.date),
        currentMonthKey
      ),
    [scopedPayments, currentMonthKey]
  );

  const monthPayments = useMemo(
    () =>
      scopedPayments.filter(
        (p) => p.date.startsWith(selectedMonth) && p.status === "Paid"
      ),
    [scopedPayments, selectedMonth]
  );

  const eligibleResidents = useMemo(
    () =>
      scopedResidents.filter(
        (r) => !r.moveInDate || r.moveInDate.slice(0, 7) <= selectedMonth
      ),
    [scopedResidents, selectedMonth]
  );

  const collectedByResident = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of monthPayments) {
      map.set(p.residentId, (map.get(p.residentId) ?? 0) + p.amount);
    }
    return map;
  }, [monthPayments]);

  const totalRentDue = useMemo(
    () => eligibleResidents.reduce((sum, r) => sum + r.rentAmount, 0),
    [eligibleResidents]
  );

  const totalCollected = useMemo(
    () => monthPayments.reduce((sum, p) => sum + p.amount, 0),
    [monthPayments]
  );

  const totalRemainingDue = Math.max(0, totalRentDue - totalCollected);

  const collectionPercent =
    totalRentDue > 0
      ? Math.min(100, Math.round((totalCollected / totalRentDue) * 100))
      : 0;

  const pendingResidents = useMemo(
    () =>
      eligibleResidents.filter((r) => {
        const paidInMonth = collectedByResident.get(r.id) ?? 0;
        const cycleDue =
          selectedMonth === currentMonthKey
            ? Math.max(0, r.rentAmount - r.paidAmount)
            : Math.max(0, r.rentAmount - paidInMonth);
        return cycleDue > 0;
      }),
    [eligibleResidents, collectedByResident, selectedMonth, currentMonthKey]
  );

  const selectedPropertyName = useMemo(() => {
    if (selectedPropertyId === "all") return "All properties";
    return (
      properties.find((p) => p.id === selectedPropertyId)?.name ??
      "Selected property"
    );
  }, [properties, selectedPropertyId]);

  const openCollectDrawer = () => {
    setUiError(null);
    const firstPending = pendingResidents[0] ?? eligibleResidents[0];
    setSelectedResidentId(firstPending?.id ?? "");
    setActiveDrawer("collect");
  };

  const handleConfirmCollect = () => {
    if (!selectedResidentId) {
      setUiError("Please select a resident before recording a demo payment.");
      return;
    }
    collectMockRent(selectedResidentId);
    setActiveDrawer(null);
  };

  if (!isDataReady || uiError) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900">
              Unable to load payment summary
            </h2>
            <p className="text-xs text-slate-600">
              {uiError ?? "Payment context is currently unavailable."}
            </p>
            <RvButton size="sm" onClick={() => setUiError(null)}>
              Try Again
            </RvButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5 space-y-4">
        {/* Header */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              {market.code === "IN"
                ? "Rent"
                : market.terminology.chargeLabel}{" "}
              &amp; Payments
            </h1>
            <RvBadge tone="neutral">Demo Data</RvBadge>
          </div>

          <div className="relative">
            <RvSelect
              aria-label="Select billing month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-3.5 pr-9 text-sm font-medium text-slate-800 shadow-2xs focus:border-[#1D4ED8]"
            >
              {monthOptions.map((monthKey) => (
                <option key={monthKey} value={monthKey}>
                  {formatMonthLabel(monthKey)}
                </option>
              ))}
            </RvSelect>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </div>
        </div>

        {/* Collection Summary Card */}
        <section
          aria-label="Collection Summary"
          className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Collection Summary
            </h2>
            <span className="truncate text-[11px] font-medium text-slate-500">
              {selectedPropertyName}
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-3xl font-extrabold tracking-tight text-slate-900">
              {formatMoney(totalCollected)}
            </p>
            <p className="text-xs font-semibold text-emerald-600">
              Collected &middot; {collectionPercent}%
            </p>
          </div>

          <div
            role="progressbar"
            aria-label="Rent collection progress"
            aria-valuenow={collectionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${collectionPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-2 divide-x divide-slate-200 rounded-xl border border-slate-100 bg-slate-50/70">
            <div className="px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-500">
                Collected
              </p>
              <p className="mt-0.5 text-sm font-bold text-emerald-700">
                {formatMoney(totalCollected)}
              </p>
            </div>
            <div className="px-3 py-2.5">
              <p className="text-[11px] font-medium text-amber-700">Due</p>
              <p className="mt-0.5 text-sm font-bold text-rose-600">
                {formatMoney(totalRemainingDue)}
              </p>
            </div>
          </div>
        </section>

        {/* Primary & Secondary Action Stack */}
        <div className="space-y-2.5">
          <RvButton
            type="button"
            onClick={openCollectDrawer}
            className="h-11 w-full rounded-xl bg-[#1D4ED8] text-sm font-semibold text-white hover:bg-[#1E40AF]"
          >
            <Wallet className="h-4 w-4" />
            Collect Payment
          </RvButton>

          <RvButton
            type="button"
            variant="outline"
            onClick={() => setActiveDrawer("reminder")}
            className="h-11 w-full rounded-xl border-[#BFDBFE] bg-[#EFF6FF] text-sm font-semibold text-slate-900 hover:bg-[#EFF6FF]"
          >
            <Send className="h-4 w-4 text-[#1D4ED8]" />
            Send Reminder
          </RvButton>

          <RvButton
            type="button"
            variant="outline"
            onClick={() => {
              setLedgerResidentFilter(null);
              setActiveDrawer("ledger");
            }}
            className="h-11 w-full rounded-xl border-[#BFDBFE] bg-white text-sm font-semibold text-slate-900 hover:bg-slate-50"
          >
            <BookOpen className="h-4 w-4 text-[#1D4ED8]" />
            View Ledger
          </RvButton>
        </div>

        {/* Empty-month notice */}
        {monthPayments.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-600">
            No payments recorded for{" "}
            <span className="font-semibold text-slate-800">
              {formatMonthLabel(selectedMonth)}
            </span>{" "}
            in demo records.
          </div>
        )}
      </div>

      {/* Collect Payment Drawer */}
      <RvDrawer
        open={activeDrawer === "collect"}
        onClose={() => setActiveDrawer(null)}
        title="Collect Payment (Demo)"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-[#1E293B]">
            <Info className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-0.5" />
            <p>
              Preview mode only: no live payment gateway or Supabase transaction
              is executed.
            </p>
          </div>

          {pendingResidents.length === 0 ? (
            <RvEmptyState
              icon={Receipt}
              title="All residents settled"
              description="No pending balances remain for the selected scope."
            />
          ) : (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="collect-resident-select"
                  className="block font-semibold text-slate-700"
                >
                  Select Resident
                </label>
                <RvSelect
                  id="collect-resident-select"
                  value={selectedResidentId}
                  onChange={(e) => setSelectedResidentId(e.target.value)}
                >
                  {pendingResidents.map((r) => {
                    const due = Math.max(0, r.rentAmount - r.paidAmount);
                    return (
                      <option key={r.id} value={r.id}>
                        {r.name} (Room {r.roomNumber}) &mdash; Due{" "}
                        {formatMoney(due)}
                      </option>
                    );
                  })}
                </RvSelect>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="collect-method-select"
                  className="block font-semibold text-slate-700"
                >
                  Payment Method
                </label>
                <RvSelect
                  id="collect-method-select"
                  value={collectMethod}
                  onChange={(e) => setCollectMethod(e.target.value)}
                >
                  <option value="UPI / Instant">UPI / Instant</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Card">Card</option>
                  <option value="Cash">Cash</option>
                </RvSelect>
              </div>

              <RvButton
                type="button"
                onClick={handleConfirmCollect}
                className="w-full h-10 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
              >
                <Wallet className="h-4 w-4" />
                Record Demo Payment ({collectMethod})
              </RvButton>
            </>
          )}
        </div>
      </RvDrawer>

      {/* Send Reminder Drawer */}
      <RvDrawer
        open={activeDrawer === "reminder"}
        onClose={() => setActiveDrawer(null)}
        title="Send Payment Reminder"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
            <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
            <p>
              Live WhatsApp / SMS reminder delivery is not connected to a
              backend messaging provider yet. No real messages will be sent.
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-slate-800">
              Pending Residents ({pendingResidents.length})
            </p>
            {pendingResidents.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3 text-slate-500">
                No residents have pending dues for{" "}
                {formatMonthLabel(selectedMonth)}.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {pendingResidents.map((r) => {
                  const due = Math.max(0, r.rentAmount - r.paidAmount);
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">
                          {r.name}
                        </p>
                        <p className="text-slate-500">
                          Room {r.roomNumber} &middot; {r.phone}
                        </p>
                      </div>
                      <span className="shrink-0 font-bold text-rose-600">
                        {formatMoney(due)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href="/roomvexa/owner/whatsapp"
            className="flex h-10 w-full items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF]"
          >
            Open WhatsApp Automation Preview
          </Link>
        </div>
      </RvDrawer>

      {/* View Ledger Drawer */}
      <RvDrawer
        open={activeDrawer === "ledger"}
        onClose={() => {
          setActiveDrawer(null);
          setLedgerResidentFilter(null);
        }}
        title={
          ledgerResidentFilter
            ? `Ledger \u2014 ${ledgerResidentFilter.name}`
            : `Ledger \u2014 ${formatMonthLabel(selectedMonth)}`
        }
      >
        <div className="space-y-4 text-xs">
          {ledgerResidentFilter && (
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
              <span className="font-medium text-slate-700">
                Filtered to {ledgerResidentFilter.name}
              </span>
              <button
                type="button"
                onClick={() => setLedgerResidentFilter(null)}
                className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                Show All
              </button>
            </div>
          )}

          <div className="space-y-2">
            <p className="font-semibold text-slate-800">
              Payment Records ({formatMonthLabel(selectedMonth)})
            </p>
            {monthPayments.filter(
              (p) =>
                !ledgerResidentFilter ||
                p.residentId === ledgerResidentFilter.id
            ).length === 0 ? (
              <RvEmptyState
                icon={BookOpen}
                title="No payments in this month"
                description={`No payment receipts match ${formatMonthLabel(selectedMonth)}.`}
              />
            ) : (
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {monthPayments
                  .filter(
                    (p) =>
                      !ledgerResidentFilter ||
                      p.residentId === ledgerResidentFilter.id
                  )
                  .map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">
                          {p.receiptNo} &middot; {p.residentName}
                        </p>
                        <p className="text-slate-500">
                          {p.date} &middot; {p.method}
                        </p>
                      </div>
                      <span className="shrink-0 font-bold text-emerald-700">
                        {formatMoney(p.amount)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-slate-800">
              Resident Balances ({eligibleResidents.length})
            </p>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {eligibleResidents.map((r) => {
                const paid = collectedByResident.get(r.id) ?? 0;
                const due = Math.max(0, r.rentAmount - paid);
                return (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-2 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {r.name}
                      </p>
                      <p className="text-slate-500">
                        Room {r.roomNumber} &middot; Paid {formatMoney(paid)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <RvBadge tone={due === 0 ? "success" : "warning"}>
                        {due === 0 ? "Paid" : `Due ${formatMoney(due)}`}
                      </RvBadge>
                      <button
                        type="button"
                        onClick={() => setLedgerResidentFilter(r)}
                        className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                      >
                        Filter
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </RvDrawer>
    </div>
  );
}
