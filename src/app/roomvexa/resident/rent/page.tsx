"use client";

import React, { useState } from "react";
import { CheckCircle2, FileText, Receipt } from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import type { MockPayment } from "@/lib/roomvexa-mock";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvCardHeader,
  RvModal,
} from "@/components/roomvexa/ui";

export default function ResidentRentPage() {
  const { market, properties, residents, payments, formatMoney, showToast } =
    useRoomvexa();
  const [selectedReceipt, setSelectedReceipt] = useState<MockPayment | null>(
    null
  );

  const me = residents[2] ?? residents[0];
  const myProp = properties.find((p) => p.id === me.propertyId) ?? properties[0];
  const myPayments = payments.filter((p) => p.residentId === me.id);
  const due = Math.max(0, me.rentAmount - me.paidAmount);

  const monthlyBreakdown = [
    { month: "Nov 2026", expected: me.rentAmount, paid: me.paidAmount, status: due > 0 ? "Pending" : "Paid" },
    { month: "Oct 2026", expected: me.rentAmount, paid: me.rentAmount, status: "Paid" },
    { month: "Sep 2026", expected: me.rentAmount, paid: me.rentAmount, status: "Paid" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {market.terminology.chargeLabel} &amp; Payments
          </h1>
          <p className="text-xs text-slate-500">
            {myProp.name} • Room {me.roomNumber} ({me.bedLabel})
          </p>
        </div>
        <RvBadge tone={due > 0 ? "warning" : "success"}>
          {due > 0 ? "Balance Pending" : "Paid in Full"}
        </RvBadge>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <RvCard className="p-4">
          <p className="text-xs text-slate-500">Monthly Rent</p>
          <p className="mt-1 text-lg sm:text-xl font-bold text-slate-900 truncate">
            {formatMoney(me.rentAmount)}
          </p>
        </RvCard>
        <RvCard className="p-4">
          <p className="text-xs text-slate-500">Paid This Cycle</p>
          <p className="mt-1 text-lg sm:text-xl font-bold text-emerald-700 truncate">
            {formatMoney(me.paidAmount)}
          </p>
        </RvCard>
        <RvCard className="p-4">
          <p className="text-xs text-slate-500">Outstanding</p>
          <p className="mt-1 text-lg sm:text-xl font-bold text-amber-700 truncate">
            {formatMoney(due)}
          </p>
        </RvCard>
        <RvCard className="p-4">
          <p className="text-xs text-slate-500">Next Due Date</p>
          <p className="mt-1 text-lg sm:text-xl font-bold text-slate-900">
            5 Dec 2026
          </p>
        </RvCard>
      </div>

      <RvCard>
        <RvCardHeader
          title="Monthly Breakdown"
          description="Cycle charges and payment status"
        />
        <div className="divide-y divide-slate-100">
          {monthlyBreakdown.map((row) => (
            <div
              key={row.month}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
            >
              <div>
                <p className="font-semibold text-slate-900">{row.month}</p>
                <p className="text-slate-500">
                  Expected: {formatMoney(row.expected)} • Paid:{" "}
                  {formatMoney(row.paid)}
                </p>
              </div>
              <RvBadge tone={row.status === "Paid" ? "success" : "warning"}>
                {row.status}
              </RvBadge>
            </div>
          ))}
        </div>
      </RvCard>

      <RvCard>
        <RvCardHeader
          title="Payment History & Receipts"
          description="Tap any payment to inspect receipt"
        />
        <div className="divide-y divide-slate-100">
          {myPayments.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Receipt className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">
                    {p.receiptNo}
                  </p>
                  <p className="text-slate-500">
                    {p.date} • {p.method}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-bold text-emerald-700">
                  {formatMoney(p.amount)}
                </span>
                <RvButton
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedReceipt(p)}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Receipt
                </RvButton>
              </div>
            </div>
          ))}
        </div>
      </RvCard>

      <RvModal
        open={selectedReceipt !== null}
        onClose={() => setSelectedReceipt(null)}
        title={`Payment Receipt — ${selectedReceipt?.receiptNo ?? ""}`}
        description="Mock digital receipt preview"
      >
        {selectedReceipt && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-slate-50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Resident</span>
                <strong className="text-slate-900">{me.name}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Property</span>
                <strong className="text-slate-900">{myProp.name}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Method</span>
                <strong className="text-slate-900">
                  {selectedReceipt.method}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Date</span>
                <strong className="text-slate-900">
                  {selectedReceipt.date}
                </strong>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2">
                <span className="font-semibold text-slate-700">Amount Paid</span>
                <strong className="text-sm text-emerald-700">
                  {formatMoney(selectedReceipt.amount)}
                </strong>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-emerald-700 flex items-center gap-1 font-medium">
                <CheckCircle2 className="h-4 w-4" />
                Verified Receipt (Mock)
              </span>
              <RvButton
                size="sm"
                onClick={() => {
                  showToast(`Downloaded ${selectedReceipt.receiptNo} (Mock)`);
                  setSelectedReceipt(null);
                }}
              >
                Download PDF
              </RvButton>
            </div>
          </div>
        )}
      </RvModal>
    </div>
  );
}
