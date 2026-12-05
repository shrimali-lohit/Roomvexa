"use client";

import React, { useState } from "react";
import { Plus, ShieldCheck, Trash2 } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { formatINR } from "@/lib/utils";
import { PaymentMethod, SettlementDeduction, Tenant } from "@/types/pg";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

function DepositSettlementForm({
  tenant,
  onClose,
}: {
  tenant: Tenant;
  onClose: () => void;
}) {
  const {
    depositTransactions,
    rentRecords,
    depositSettlements,
    settleTenantDepositAndCheckout,
  } = usePGStore();

  const alreadySettled = depositSettlements.some(
    (s) => s.tenantId === tenant.id
  );

  const tenantTxs = depositTransactions.filter(
    (tx) => tx.tenantId === tenant.id
  );
  const originalDeposit =
    tenantTxs.length > 0
      ? Math.max(
          0,
          tenantTxs.reduce(
            (sum, tx) =>
              tx.type === "Received" ? sum + tx.amount : sum - tx.amount,
            0
          )
        )
      : tenant.securityDeposit;

  const tenantRents = rentRecords.filter((r) => r.tenantId === tenant.id);
  const outstandingRent =
    tenantRents.length > 0
      ? tenantRents.reduce(
          (sum, r) => sum + Math.max(0, r.expectedAmount - r.paidAmount),
          0
        )
      : Math.max(0, tenant.monthlyRent - tenant.rentPaidThisMonth);

  const [settlementDate, setSettlementDate] = useState(
    tenant.checkoutDate || new Date().toISOString().slice(0, 10)
  );
  const [deductions, setDeductions] = useState<SettlementDeduction[]>([]);
  const [newReason, setNewReason] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [refundMethod, setRefundMethod] = useState<PaymentMethod>("UPI");
  const [checkoutReason, setCheckoutReason] = useState("Job Relocation");
  const [notes, setNotes] = useState("");

  const totalDeductions = deductions.reduce((sum, d) => sum + d.amount, 0);
  const net = originalDeposit - outstandingRent - totalDeductions;
  const refundableAmount = Math.max(0, net);
  const additionalPayable = Math.max(0, -net);

  const addDeduction = () => {
    const amt = Number(newAmount);
    if (!newReason.trim() || !Number.isFinite(amt) || amt <= 0) return;
    setDeductions((prev) => [
      ...prev,
      { reason: newReason.trim(), amount: amt },
    ]);
    setNewReason("");
    setNewAmount("");
  };

  if (alreadySettled) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          Security deposit for <strong>{tenant.fullName}</strong> has already
          been settled. Duplicate settlements are blocked.
        </div>
        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const ok = settleTenantDepositAndCheckout({
          tenantId: tenant.id,
          settlementDate,
          deductions,
          refundMethod,
          checkoutReason,
          notes,
        });
        if (ok) onClose();
      }}
    >
      {/* Financial Breakdown */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
        <div className="flex justify-between">
          <span className="text-slate-600">Original Security Deposit</span>
          <span className="font-semibold text-slate-900">
            {formatINR(originalDeposit)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Outstanding Rent</span>
          <span className="font-semibold text-red-600">
            -{formatINR(outstandingRent)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Approved Deductions</span>
          <span className="font-semibold text-red-600">
            -{formatINR(totalDeductions)}
          </span>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-2 text-sm">
          <span className="font-semibold text-slate-800">
            {additionalPayable > 0
              ? "Additional Payable by Tenant"
              : "Refundable Amount"}
          </span>
          <span
            className={`font-bold ${
              additionalPayable > 0 ? "text-red-600" : "text-emerald-700"
            }`}
          >
            {formatINR(
              additionalPayable > 0 ? additionalPayable : refundableAmount
            )}
          </span>
        </div>
      </div>

      {/* Add Deductions */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-700">
          Approved Deductions (Reason + Amount required)
        </p>
        <div className="flex gap-2">
          <Input
            value={newReason}
            onChange={(e) => setNewReason(e.target.value)}
            placeholder="e.g. Painting / Key replacement"
            className="h-9 flex-1"
          />
          <Input
            type="number"
            min={1}
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            placeholder="₹"
            className="h-9 w-24"
          />
          <Button type="button" size="sm" variant="outline" onClick={addDeduction}>
            <Plus className="h-3.5 w-3.5" /> Add
          </Button>
        </div>

        {deductions.length > 0 && (
          <div className="space-y-1.5">
            {deductions.map((d, idx) => (
              <div
                key={`${d.reason}-${idx}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              >
                <span className="text-slate-700">{d.reason}</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-red-600">
                    -{formatINR(d.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDeductions((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                    aria-label="Remove deduction"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Settlement Date" required>
          <Input
            type="date"
            value={settlementDate}
            onChange={(e) => setSettlementDate(e.target.value)}
            required
          />
        </FormField>
        <FormField label="Refund Method" required>
          <Select
            value={refundMethod}
            onChange={(e) => setRefundMethod(e.target.value as PaymentMethod)}
          >
            <option value="UPI">UPI</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Cash">Cash</option>
            <option value="Other">Other</option>
          </Select>
        </FormField>
      </div>

      <FormField label="Checkout Reason">
        <Select
          value={checkoutReason}
          onChange={(e) => setCheckoutReason(e.target.value)}
        >
          <option value="Job Relocation">Job Relocation</option>
          <option value="Studies Completed">Studies Completed</option>
          <option value="Personal Reasons">Personal Reasons</option>
          <option value="Lease Ended">Lease Ended</option>
          <option value="Other">Other</option>
        </Select>
      </FormField>

      <FormField label="Settlement Notes">
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="UTR ref or handover notes..."
        />
      </FormField>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          <ShieldCheck className="h-4 w-4" /> Complete Settlement & Checkout
        </Button>
      </div>
    </form>
  );
}

export function DepositSettlementModal({
  tenant,
  onClose,
}: {
  tenant: Tenant | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={Boolean(tenant)}
      onClose={onClose}
      title={`Checkout Settlement — ${tenant?.fullName ?? ""}`}
      description="Calculate deposit refund, deductions, and complete checkout"
    >
      {tenant && (
        <DepositSettlementForm
          key={tenant.id}
          tenant={tenant}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
