"use client";

import React, { useState } from "react";
import { LogOut, ShieldCheck } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { Tenant } from "@/types/pg";
import { DepositSettlementModal } from "@/components/tenants/deposit-settlement-modal";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

function CheckOutForm({
  tenant,
  onClose,
}: {
  tenant: Tenant;
  onClose: () => void;
}) {
  const { checkoutTenant } = usePGStore();

  const [actualDate, setActualDate] = useState(
    tenant.checkoutDate || new Date().toISOString().slice(0, 10)
  );
  const [reason, setReason] = useState("Job Relocation");
  const [remarks, setRemarks] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const ok = checkoutTenant(tenant.id, actualDate, reason, remarks);
        if (ok) onClose();
      }}
    >
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
        Confirming checkout will mark <strong>{tenant.fullName}</strong> as{" "}
        <strong>Checked Out</strong> and immediately free their assigned bed as{" "}
        <strong>Vacant</strong>. Historical data is never deleted.
      </div>

      <FormField label="Actual Checkout Date" required>
        <Input
          type="date"
          value={actualDate}
          onChange={(e) => setActualDate(e.target.value)}
          required
        />
      </FormField>

      <FormField label="Checkout Reason" required>
        <Select value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="Job Relocation">Job Relocation</option>
          <option value="Studies Completed">Studies Completed</option>
          <option value="Personal Reasons">Personal Reasons</option>
          <option value="Lease Ended">Lease Ended</option>
          <option value="Other">Other</option>
        </Select>
      </FormField>

      <FormField label="Remarks (Optional)">
        <Textarea
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="Key returned, room inspection notes..."
        />
      </FormField>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="amber">
          <LogOut className="h-4 w-4" /> Confirm Check-Out
        </Button>
      </div>
    </form>
  );
}

export function CheckOutModal({
  tenant,
  onClose,
}: {
  tenant: Tenant | null;
  onClose: () => void;
}) {
  const [settleTenant, setSettleTenant] = useState<Tenant | null>(null);

  return (
    <>
      <Modal
        open={Boolean(tenant)}
        onClose={onClose}
        title={`Check Out — ${tenant?.fullName ?? ""}`}
        description="Release bed to Vacant while preserving historical tenant & lease records"
        maxWidth="sm"
      >
        {tenant && (
          <div className="space-y-3">
            <Button
              type="button"
              variant="outline"
              className="w-full justify-center border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE]"
              onClick={() => {
                const target = tenant;
                onClose();
                setSettleTenant(target);
              }}
            >
              <ShieldCheck className="h-4 w-4" />
              Settle Security Deposit & Check Out
            </Button>
            <CheckOutForm key={tenant.id} tenant={tenant} onClose={onClose} />
          </div>
        )}
      </Modal>
      <DepositSettlementModal
        tenant={settleTenant}
        onClose={() => setSettleTenant(null)}
      />
    </>
  );
}
