"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Phone,
  ShieldAlert,
  ShieldCheck,
  User,
} from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatDateIN, formatINR, maskDocumentNumber } from "@/lib/utils";
import { CheckOutModal } from "@/components/tenants/check-out-modal";
import { TenantFormModal } from "@/components/tenants/tenant-form-modal";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { DashboardSkeleton } from "@/components/ui/skeleton";

export default function TenantProfilePage() {
  const params = useParams<{ id: string }>();
  const tenantId = params.id;

  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    tenants,
    properties,
    rooms,
    beds,
  } = usePGStore();
  const tenant = tenants.find((t) => t.id === tenantId);

  const [editOpen, setEditOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [showIdNumber, setShowIdNumber] = useState(false);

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
    (!tenant || !staffScope.isPropertyAssigned(tenant.propertyId))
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
                This tenant profile is not accessible under your current Staff
                property assignment in Demo Mode.
              </p>
              <p className="text-[11px] text-slate-400">
                Demo-mode UI scope only — server authorization is enforced
                separately by Supabase RLS.
              </p>
            </div>
            <div className="pt-1">
              <Link
                href="/tenants"
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Tenants
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="space-y-4">
        <Link
          href="/tenants"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" /> Back to Tenants
        </Link>
        <EmptyState
          icon={User}
          title="Tenant not found"
          description="This tenant record could not be found."
        />
      </div>
    );
  }

  const property = properties.find((p) => p.id === tenant.propertyId);
  const room = rooms.find((r) => r.id === tenant.roomId);
  const bed = beds.find((b) => b.id === tenant.bedId);

  const statusVariant =
    tenant.status === "Active"
      ? "success"
      : tenant.status === "Notice Period" || tenant.status === "Checkout Pending"
      ? "warning"
      : tenant.status === "Upcoming"
      ? "info"
      : "default";

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/tenants"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Tenants
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {tenant.fullName}
            </h1>
            <Badge variant={statusVariant}>{tenant.status}</Badge>
            <span className="text-xs font-mono text-slate-400">
              {tenant.tenantCode}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {property?.name ?? "—"} • Room {room?.roomNumber ?? "—"} •{" "}
            {bed?.label ?? "—"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setEditOpen(true)}
          >
            <Pencil className="h-4 w-4" /> Edit Tenant
          </Button>
          {tenant.status !== "Checked Out" && (
            <Button
              size="sm"
              variant="amber"
              onClick={() => setCheckoutOpen(true)}
            >
              <LogOut className="h-4 w-4" /> Check Out
            </Button>
          )}
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Personal & Contact */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <User className="h-4 w-4 text-[#1D4ED8]" />
              Personal & Contact Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Gender</span>
              <span className="font-medium text-slate-900">
                {tenant.gender ?? "Not specified"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date of Birth</span>
              <span className="font-medium text-slate-900">
                {formatDateIN(tenant.dateOfBirth ?? "")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Mobile</span>
              <a
                href={`tel:${tenant.phone}`}
                className="font-medium text-emerald-700 flex items-center gap-1"
              >
                <Phone className="h-3 w-3" /> {tenant.phone}
              </a>
            </div>
            {tenant.alternatePhone && (
              <div className="flex justify-between">
                <span className="text-slate-500">Alternate Phone</span>
                <span className="font-medium text-slate-900">
                  {tenant.alternatePhone}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">Email</span>
              <span className="font-medium text-slate-900">
                {tenant.email ?? "Not provided"}
              </span>
            </div>
            <div className="flex justify-between gap-4 pt-1 border-t border-slate-100">
              <span className="text-slate-500 shrink-0">Permanent Address</span>
              <span className="font-medium text-slate-900 text-right">
                {tenant.permanentAddress
                  ? `${tenant.permanentAddress}${
                      tenant.city ? `, ${tenant.city}` : ""
                    }${tenant.state ? `, ${tenant.state}` : ""}${
                      tenant.pinCode ? ` - ${tenant.pinCode}` : ""
                    }`
                  : "Not provided"}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Tenancy Details */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#1D4ED8]" />
              Tenancy & Stay Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Property</span>
              <span className="font-medium text-slate-900">
                {property?.name ?? "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Room & Bed</span>
              <span className="font-medium text-slate-900">
                Room {room?.roomNumber ?? "—"} • {bed?.label ?? "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Check-In Date</span>
              <span className="font-medium text-slate-900">
                {formatDateIN(tenant.checkInDate ?? tenant.joiningDate)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Expected Checkout</span>
              <span className="font-medium text-slate-900">
                {formatDateIN(tenant.expectedCheckOutDate ?? "")}
              </span>
            </div>
            {(tenant.actualCheckOutDate || tenant.checkoutDate) && (
              <div className="flex justify-between">
                <span className="text-slate-500">Actual Checkout</span>
                <span className="font-medium text-amber-700">
                  {formatDateIN(
                    tenant.actualCheckOutDate ?? tenant.checkoutDate ?? ""
                  )}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-1 border-t border-slate-100">
              <span className="text-slate-500">Monthly Rent</span>
              <span className="font-bold text-slate-900">
                {formatINR(tenant.monthlyRent)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Security Deposit</span>
              <span className="font-semibold text-slate-900">
                {formatINR(tenant.securityDeposit)}
              </span>
            </div>
            {tenant.checkoutReason && (
              <div className="flex justify-between pt-1 border-t border-slate-100">
                <span className="text-slate-500">Checkout Reason</span>
                <span className="font-medium text-slate-900">
                  {tenant.checkoutReason}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Emergency Contact */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#1D4ED8]" />
              Emergency Contact
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Contact Name</span>
              <span className="font-medium text-slate-900">
                {tenant.emergencyContactName ?? "Not provided"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Relation</span>
              <span className="font-medium text-slate-900">
                {tenant.emergencyContactRelation ?? "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Phone</span>
              <span className="font-medium text-slate-900">
                {tenant.emergencyContactPhone ?? tenant.emergencyContact}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Identity Information (Masked) */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
              Identity Verification
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Document Type</span>
              <span className="font-medium text-slate-900">
                {tenant.identityDocumentType ?? "Not provided"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Document Number</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-medium text-slate-900">
                  {showIdNumber
                    ? tenant.identityDocumentNumber ?? "Not provided"
                    : maskDocumentNumber(tenant.identityDocumentNumber)}
                </span>
                {tenant.identityDocumentNumber && (
                  <button
                    type="button"
                    onClick={() => setShowIdNumber((v) => !v)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    aria-label={showIdNumber ? "Hide ID number" : "Show ID number"}
                  >
                    {showIdNumber ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
            {tenant.notes && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-500 block">Notes</span>
                <p className="mt-0.5 text-slate-800">{tenant.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <TenantFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        editingTenant={tenant}
      />

      <CheckOutModal
        tenant={checkoutOpen ? tenant : null}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}
