"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Download, Printer, Receipt, ShieldAlert } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatDateIN, formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { DashboardSkeleton } from "@/components/ui/skeleton";

export default function PaymentReceiptPage() {
  const params = useParams<{ id: string }>();
  const paymentId = params.id;

  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    payments,
    tenants,
    properties,
    rooms,
    beds,
  } = usePGStore();
  const payment = payments.find((p) => p.id === paymentId);

  if (!hydrated) {
    return <DashboardSkeleton />;
  }

  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });

  if (
    staffScope.isStaff &&
    (!payment || !staffScope.isPropertyAssigned(payment.propertyId))
  ) {
    return (
      <div className="mx-auto max-w-lg py-10">
        <Card className="border-amber-200 bg-white">
          <CardContent className="p-6 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-bold text-slate-900">
                Access Restricted
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                This payment receipt is not accessible under your current Staff
                property assignment in Demo Mode.
              </p>
              <p className="text-[11px] text-slate-400">
                Demo-mode UI scope only — server authorization is enforced
                separately by Supabase RLS.
              </p>
            </div>
            <div className="pt-1">
              <Link
                href="/payments"
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Payments
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!payment) {
    return (
      <div className="space-y-4">
        <Link
          href="/payments"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" /> Back to Payments
        </Link>
        <EmptyState
          icon={Receipt}
          title="Receipt not found"
          description="This payment receipt could not be found."
        />
      </div>
    );
  }

  const tenant = tenants.find((t) => t.id === payment.tenantId);
  const property = properties.find((p) => p.id === payment.propertyId);
  const room = rooms.find((r) => r.id === tenant?.roomId);
  const bed = beds.find((b) => b.id === tenant?.bedId);

  const handleDownload = () => {
    const lines = [
      "PG MANAGER — RENT PAYMENT RECEIPT",
      "------------------------------------------",
      `Receipt No:      ${payment.receiptNo}`,
      `Payment Date:    ${formatDateIN(payment.date)}`,
      `Billing Month:   ${payment.monthFor}`,
      `Property:        ${property?.name ?? "—"} (${property?.city ?? ""})`,
      `Tenant:          ${tenant?.fullName ?? "—"} (${tenant?.tenantCode ?? "—"})`,
      `Phone:           ${tenant?.phone ?? "—"}`,
      `Room / Bed:      Room ${room?.roomNumber ?? "—"} / ${bed?.label ?? "—"}`,
      `Payment Method:  ${payment.method}`,
      `Reference No:    ${payment.referenceNumber ?? "N/A"}`,
      `Amount Paid:     ${formatINR(payment.amount)}`,
      `Remaining Bal:   ${
        payment.remainingBalance !== undefined
          ? formatINR(payment.remainingBalance)
          : "N/A"
      }`,
      `Notes:           ${payment.notes ?? "—"}`,
      "------------------------------------------",
      "Thank you for your payment!",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${payment.receiptNo}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link
          href="/payments"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" /> Back to Payments
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="h-4 w-4" /> Download Receipt
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print Receipt
          </Button>
        </div>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="border-b border-slate-100 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                PG Manager • Official Rent Receipt
              </p>
              <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                {property?.name ?? "Payment Receipt"}
              </h1>
              <p className="text-xs text-slate-500">
                {property?.address}, {property?.city}
              </p>
            </div>
            <div className="text-right">
              <Badge variant="success">PAID</Badge>
              <p className="mt-1 text-xs font-mono font-semibold text-slate-800">
                {payment.receiptNo}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
            <div>
              <p className="text-slate-500">Tenant Name</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {tenant?.fullName ?? "—"}
              </p>
              <p className="text-slate-500">{tenant?.tenantCode}</p>
            </div>
            <div className="text-right">
              <p className="text-slate-500">Accommodation</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                Room {room?.roomNumber ?? "—"} • {bed?.label ?? "—"}
              </p>
              <p className="text-slate-500">{tenant?.phone}</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Billing Month</span>
              <span className="font-medium text-slate-900">
                {payment.monthFor}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Date</span>
              <span className="font-medium text-slate-900">
                {formatDateIN(payment.date)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-medium text-slate-900">{payment.method}</span>
            </div>
            {payment.referenceNumber && (
              <div className="flex justify-between">
                <span className="text-slate-500">Reference Number</span>
                <span className="font-mono font-medium text-slate-900">
                  {payment.referenceNumber}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-100 pt-3">
              <span className="text-sm font-semibold text-slate-700">
                Amount Paid
              </span>
              <span className="text-lg font-bold text-emerald-700">
                {formatINR(payment.amount)}
              </span>
            </div>
            {payment.remainingBalance !== undefined && (
              <div className="flex justify-between">
                <span className="text-slate-500">Remaining Balance</span>
                <span className="font-semibold text-slate-900">
                  {formatINR(payment.remainingBalance)}
                </span>
              </div>
            )}
            {payment.notes && (
              <div className="border-t border-slate-100 pt-2">
                <span className="text-slate-500 block">Notes</span>
                <p className="mt-0.5 text-slate-800">{payment.notes}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
