"use client";

import React, { useState } from "react";
import { MessageSquareWarning, Plus, Search } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatDateIN } from "@/lib/utils";
import { Complaint, ComplaintPriority, ComplaintStatus } from "@/types/pg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";

function NewComplaintForm({ onClose }: { onClose: () => void }) {
  const {
    role,
    demoStaffId,
    staff,
    properties,
    tenants,
    submitComplaint,
  } = usePGStore();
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
  const [category, setCategory] = useState("Wi-Fi");
  const [priority, setPriority] = useState<ComplaintPriority>("Medium");
  const [description, setDescription] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const selected = activeTenants.find((t) => t.id === effectiveTenantId);
        if (!selected || !staffScope.isPropertyAssigned(selected.propertyId)) {
          return;
        }
        const ok = submitComplaint({
          tenantId: selected.id,
          category,
          description,
          priority,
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
        <FormField label="Category" required>
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Wi-Fi">Wi-Fi</option>
            <option value="Plumbing">Plumbing</option>
            <option value="Electrical">Electrical</option>
            <option value="Housekeeping">Housekeeping</option>
            <option value="Food">Food</option>
            <option value="Other">Other</option>
          </Select>
        </FormField>
        <FormField label="Priority" required>
          <Select
            value={priority}
            onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </Select>
        </FormField>
      </div>
      <FormField label="Description" required>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the complaint..."
          required
        />
      </FormField>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Register Complaint</Button>
      </div>
    </form>
  );
}

function UpdateComplaintForm({
  complaint,
  onClose,
}: {
  complaint: Complaint;
  onClose: () => void;
}) {
  const { updateComplaintStatus } = usePGStore();
  const [status, setStatus] = useState<ComplaintStatus>(complaint.status);
  const [assignedStaff, setAssignedStaff] = useState(
    complaint.assignedStaff ?? ""
  );
  const [resolutionNotes, setResolutionNotes] = useState(
    complaint.resolutionNotes ?? ""
  );

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const ok = updateComplaintStatus(
          complaint.id,
          status,
          resolutionNotes,
          assignedStaff
        );
        if (ok) onClose();
      }}
    >
      <FormField label="Status">
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
        >
          <option value="Open">Open</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </Select>
      </FormField>
      <FormField label="Assigned Person">
        <Input
          value={assignedStaff}
          onChange={(e) => setAssignedStaff(e.target.value)}
          placeholder="Staff member name"
        />
      </FormField>
      <FormField label="Resolution / Timeline Note">
        <Textarea
          value={resolutionNotes}
          onChange={(e) => setResolutionNotes(e.target.value)}
          placeholder="Action taken or resolution details..."
        />
      </FormField>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Save Update</Button>
      </div>
    </form>
  );
}

export default function ComplaintsPage() {
  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    complaints,
    tenants,
    properties,
    selectedPropertyId,
    updateComplaintStatus,
  } = usePGStore();

  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<Complaint | null>(null);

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
  const scopedComplaints = staffScope.filterByAssignedProperty(
    complaints,
    (c) => c.propertyId
  );

  const list = scopedComplaints
    .filter((c) =>
      selectedPropertyId === "all" ? true : c.propertyId === selectedPropertyId
    )
    .filter((c) => (statusFilter === "all" ? true : c.status === statusFilter))
    .filter((c) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      const tenant = scopedTenants.find((t) => t.id === c.tenantId);
      return (
        c.complaintCode.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (tenant?.fullName ?? "").toLowerCase().includes(q)
      );
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Complaints
            </h1>
            {staffScope.isStaff && (
              <Badge variant="warning">DEMO Property Scope</Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Register tenant complaints, assign staff, and track resolution timeline
          </p>
        </div>
        <Button
          size="sm"
          disabled={staffScope.isStaff && scopedProperties.length === 0}
          onClick={() => setAddOpen(true)}
        >
          <Plus className="h-4 w-4" /> Register Complaint
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search complaints"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search complaint ID, tenant, category..."
            className="pl-9 h-9"
          />
        </div>
        <Select
          aria-label="Filter complaint status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 w-40"
        >
          <option value="all">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </Select>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={MessageSquareWarning}
          title="No complaints found"
          description="No complaints match the current filter."
        />
      ) : (
        <div className="space-y-2.5">
          {list.map((c) => {
            const tenant = tenants.find((t) => t.id === c.tenantId);
            const prop = properties.find((p) => p.id === c.propertyId);
            return (
              <Card key={c.id}>
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono text-slate-400">
                          {c.complaintCode}
                        </span>
                        <p className="text-sm font-semibold text-slate-900">
                          {c.category}
                        </p>
                        <Badge>{c.priority}</Badge>
                        <Badge
                          variant={
                            c.status === "Resolved" || c.status === "Closed"
                              ? "success"
                              : c.status === "In Progress"
                              ? "info"
                              : "warning"
                          }
                        >
                          {c.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {c.description}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {tenant?.fullName} • {prop?.name} (Room {c.roomNumber}) •{" "}
                        {formatDateIN(c.createdDate)}
                        {c.assignedStaff ? ` • Staff: ${c.assignedStaff}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Select
                        aria-label={`Update status for ${c.complaintCode}`}
                        value={c.status}
                        onChange={(e) => {
                          if (!staffScope.isPropertyAssigned(c.propertyId)) {
                            return;
                          }
                          updateComplaintStatus(
                            c.id,
                            e.target.value as ComplaintStatus
                          );
                        }}
                        className="h-8 w-32 text-xs"
                      >
                        <option value="Open">Open</option>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                      </Select>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditing(c)}
                      >
                        Details
                      </Button>
                    </div>
                  </div>
                  {c.resolutionNotes && (
                    <div className="rounded-lg bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
                      <strong>Resolution:</strong> {c.resolutionNotes}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Register Complaint"
      >
        {addOpen && <NewComplaintForm onClose={() => setAddOpen(false)} />}
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Manage ${editing?.complaintCode ?? ""}`}
        maxWidth="sm"
      >
        {editing && (
          <UpdateComplaintForm
            key={editing.id}
            complaint={editing}
            onClose={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}
