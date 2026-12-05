"use client";

import React, { useState } from "react";
import {
  MessageCircle,
  Phone,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatDateIN, formatINR } from "@/lib/utils";
import { Enquiry, EnquiryStatus } from "@/types/pg";
import { QuickActionModals } from "@/components/dashboard/quick-action-modals";
import { TenantFormModal } from "@/components/tenants/tenant-form-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { DashboardSkeleton } from "@/components/ui/skeleton";

const STATUS_OPTIONS: EnquiryStatus[] = [
  "New",
  "Contacted",
  "Visit Scheduled",
  "Booked",
  "Lost",
];

export default function EnquiriesPage() {
  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    enquiries,
    properties,
    selectedPropertyId,
    updateEnquiryStatus,
    deleteEnquiry,
  } = usePGStore();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [convertTarget, setConvertTarget] = useState<Enquiry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Enquiry | null>(null);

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
  const scopedEnquiries = staffScope.filterByAssignedProperty(
    enquiries,
    (q) => q.preferredPropertyId
  );

  const list = scopedEnquiries
    .filter((q) =>
      selectedPropertyId === "all"
        ? true
        : q.preferredPropertyId === selectedPropertyId
    )
    .filter((q) => (statusFilter === "all" ? true : q.status === statusFilter))
    .filter((q) => {
      const s = search.trim().toLowerCase();
      if (!s) return true;
      return (
        q.prospectName.toLowerCase().includes(s) ||
        q.mobile.toLowerCase().includes(s) ||
        q.roomType.toLowerCase().includes(s)
      );
    });

  const statusVariant = (status: EnquiryStatus) => {
    if (status === "Booked") return "success";
    if (status === "Visit Scheduled") return "info";
    if (status === "Contacted") return "warning";
    if (status === "Lost") return "destructive";
    return "default";
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Enquiries & Leads"
        description="Track walk-ins, schedule property visits, and convert leads to tenants"
        badge={
          <div className="flex items-center gap-1.5">
            <Badge variant="success">{list.length} Leads</Badge>
            {staffScope.isStaff && (
              <Badge variant="warning">DEMO Property Scope</Badge>
            )}
          </div>
        }
        actions={
          <Button
            size="sm"
            disabled={staffScope.isStaff && scopedProperties.length === 0}
            onClick={() => setAddOpen(true)}
          >
            <Plus className="h-4 w-4" /> Add Enquiry
          </Button>
        }
      />

      {/* Search & Filter */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search enquiries"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search prospect, mobile, room type..."
            className="pl-9 h-9"
          />
        </div>
        <Select
          aria-label="Filter enquiry status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 w-full sm:w-44"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="No enquiries found"
          description="Add a new PG enquiry or clear your search/status filters."
          action={
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" /> Add Enquiry
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {list.map((q) => {
            const prop = properties.find((p) => p.id === q.preferredPropertyId);
            const digits = q.mobile.replace(/\D/g, "");
            const waText = encodeURIComponent(
              `Hi ${q.prospectName}, following up on your enquiry for ${
                prop?.name ?? "our PG"
              } (${q.roomType}). Let us know when you'd like to visit!`
            );

            return (
              <Card key={q.id} className="flex flex-col justify-between">
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {q.prospectName}
                      </p>
                      <p className="text-xs text-slate-500">{q.mobile}</p>
                    </div>
                    <Badge variant={statusVariant(q.status)}>{q.status}</Badge>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <p>
                      {prop?.name ?? "Any PG"} • {q.roomType}
                    </p>
                    <p className="text-slate-500">
                      Budget: {formatINR(q.budget)} • Move-in:{" "}
                      {formatDateIN(q.moveInDate)}
                    </p>
                    <p className="text-slate-500">
                      Follow-up: {formatDateIN(q.followUpDate)}
                    </p>
                    {q.notes && (
                      <p className="text-slate-500 italic">{q.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <Select
                      aria-label={`Update status for ${q.prospectName}`}
                      value={q.status}
                      onChange={(e) =>
                        updateEnquiryStatus(
                          q.id,
                          e.target.value as EnquiryStatus
                        )
                      }
                      className="h-8 w-36 text-xs"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </Select>

                    <div className="flex items-center gap-1">
                      <a
                        href={`tel:${q.mobile}`}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
                        aria-label={`Call ${q.prospectName}`}
                      >
                        <Phone className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={`https://wa.me/${digits}?text=${waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100"
                        aria-label={`WhatsApp ${q.prospectName}`}
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(q)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        aria-label={`Delete ${q.prospectName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {q.status !== "Booked" && q.status !== "Lost" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE]"
                      onClick={() => setConvertTarget(q)}
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Convert to Tenant
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <QuickActionModals
        activeAction={addOpen ? "add_enquiry" : null}
        onClose={() => setAddOpen(false)}
      />

      <TenantFormModal
        open={Boolean(convertTarget)}
        onClose={() => setConvertTarget(null)}
        prefill={
          convertTarget
            ? {
                fullName: convertTarget.prospectName,
                phone: convertTarget.mobile,
                propertyId: convertTarget.preferredPropertyId,
                notes: convertTarget.notes,
              }
            : null
        }
        onSuccess={() => {
          if (convertTarget) {
            updateEnquiryStatus(convertTarget.id, "Booked");
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteEnquiry(deleteTarget.id);
        }}
        title="Delete Enquiry"
        description={`Delete lead for ${deleteTarget?.prospectName ?? ""}?`}
        confirmLabel="Delete Enquiry"
      />
    </div>
  );
}
