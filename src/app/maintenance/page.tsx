"use client";

import React, { useState } from "react";
import { Plus, Search, Wrench } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatDateIN, formatINR } from "@/lib/utils";
import {
  ComplaintPriority,
  MaintenanceRequest,
  MaintenanceStatus,
} from "@/types/pg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";

function MaintenanceForm({ onClose }: { onClose: () => void }) {
  const {
    role,
    demoStaffId,
    properties,
    rooms,
    beds,
    tenants,
    staff,
    addMaintenanceRequest,
  } = usePGStore();

  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });
  const scopedProperties = staffScope.scopedProperties;
  const scopedRooms = staffScope.filterByAssignedProperty(
    rooms,
    (r) => r.propertyId
  );
  const scopedBeds = staffScope.filterByAssignedProperty(
    beds,
    (b) => b.propertyId
  );
  const scopedTenants = staffScope.filterByAssignedProperty(
    tenants,
    (t) => t.propertyId
  );

  const [propertyId, setPropertyId] = useState(scopedProperties[0]?.id ?? "");
  const effectivePropertyId = scopedProperties.some((p) => p.id === propertyId)
    ? propertyId
    : scopedProperties[0]?.id ?? "";
  const getDefaultAssigneeForProperty = (propId: string): string => {
    if (!propId) return "";
    if (staffScope.isStaff) {
      return staffScope.activeStaff &&
        staffScope.activeStaff.active &&
        staffScope.isPropertyAssigned(propId)
        ? staffScope.activeStaff.name
        : "";
    }
    const matchingStaff = staff.find(
      (s) => s.active && s.assignedPropertyIds.includes(propId)
    );
    return matchingStaff?.name ?? "";
  };

  const [roomId, setRoomId] = useState("");
  const [bedId, setBedId] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [category, setCategory] = useState("Plumbing");
  const [priority, setPriority] = useState<ComplaintPriority>("Medium");
  const [assignedTo, setAssignedTo] = useState(() =>
    getDefaultAssigneeForProperty(effectivePropertyId)
  );
  const [assignedToDirty, setAssignedToDirty] = useState(false);
  const [estimatedCost, setEstimatedCost] = useState("");
  const [description, setDescription] = useState("");

  const propRooms = scopedRooms.filter(
    (r) => r.propertyId === effectivePropertyId
  );
  const effectiveRoomId = propRooms.some((r) => r.id === roomId) ? roomId : "";
  const roomBeds = scopedBeds.filter((b) => b.roomId === effectiveRoomId);
  const effectiveBedId = roomBeds.some((b) => b.id === bedId) ? bedId : "";
  const propTenants = scopedTenants.filter(
    (t) => t.propertyId === effectivePropertyId
  );
  const effectiveTenantId = propTenants.some((t) => t.id === tenantId)
    ? tenantId
    : "";

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          !effectivePropertyId ||
          !staffScope.isPropertyAssigned(effectivePropertyId)
        ) {
          return;
        }
        const ok = addMaintenanceRequest({
          propertyId: effectivePropertyId,
          roomId: effectiveRoomId || undefined,
          bedId: effectiveBedId || undefined,
          tenantId: effectiveTenantId || undefined,
          category,
          description,
          priority,
          assignedTo,
          estimatedCost: estimatedCost ? Number(estimatedCost) : undefined,
        });
        if (ok) onClose();
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Property" required>
          <Select
            value={effectivePropertyId}
            onChange={(e) => {
              const nextPropId = e.target.value;
              setPropertyId(nextPropId);
              setRoomId("");
              setBedId("");
              setTenantId("");
              if (!assignedToDirty) {
                setAssignedTo(getDefaultAssigneeForProperty(nextPropId));
              }
            }}
          >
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
        </FormField>
        <FormField label="Room (Optional)">
          <Select
            value={effectiveRoomId}
            onChange={(e) => {
              setRoomId(e.target.value);
              setBedId("");
            }}
          >
            <option value="">Common Area / All</option>
            {propRooms.map((r) => (
              <option key={r.id} value={r.id}>
                Room {r.roomNumber}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Bed (Optional)">
          <Select
            value={effectiveBedId}
            onChange={(e) => setBedId(e.target.value)}
          >
            <option value="">Not bed-specific</option>
            {roomBeds.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Tenant (Optional)">
          <Select
            value={effectiveTenantId}
            onChange={(e) => setTenantId(e.target.value)}
          >
            <option value="">None</option>
            {propTenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.fullName}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Category" required>
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Plumbing">Plumbing</option>
            <option value="Electrical">Electrical</option>
            <option value="Wi-Fi">Wi-Fi</option>
            <option value="Carpentry">Carpentry</option>
            <option value="Appliance">Appliance</option>
            <option value="Cleaning">Cleaning</option>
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

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Assigned To">
          <Input
            value={assignedTo}
            onChange={(e) => {
              setAssignedToDirty(true);
              setAssignedTo(e.target.value);
            }}
            placeholder="Staff / Technician"
          />
        </FormField>
        <FormField label="Estimated Cost (₹)">
          <Input
            type="number"
            min={0}
            value={estimatedCost}
            onChange={(e) => setEstimatedCost(e.target.value)}
            placeholder="500"
          />
        </FormField>
      </div>

      <FormField label="Description" required>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the repair or maintenance task..."
          required
        />
      </FormField>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Create Request</Button>
      </div>
    </form>
  );
}

function UpdateMaintenanceForm({
  req,
  onClose,
}: {
  req: MaintenanceRequest;
  onClose: () => void;
}) {
  const { updateMaintenanceRequest } = usePGStore();
  const [status, setStatus] = useState<MaintenanceStatus>(req.status);
  const [assignedTo, setAssignedTo] = useState(req.assignedTo ?? "");
  const [actualCost, setActualCost] = useState(
    req.actualCost !== undefined ? String(req.actualCost) : ""
  );

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const ok = updateMaintenanceRequest(req.id, {
          status,
          assignedTo,
          actualCost: actualCost ? Number(actualCost) : undefined,
        });
        if (ok) onClose();
      }}
    >
      <FormField label="Status">
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as MaintenanceStatus)}
        >
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </Select>
      </FormField>
      <FormField label="Assigned Person">
        <Input
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
        />
      </FormField>
      <FormField label="Actual Cost (₹)">
        <Input
          type="number"
          min={0}
          value={actualCost}
          onChange={(e) => setActualCost(e.target.value)}
          placeholder="Final repair cost"
        />
      </FormField>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Update Request</Button>
      </div>
    </form>
  );
}

export default function MaintenancePage() {
  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    maintenanceRequests,
    properties,
    rooms,
    selectedPropertyId,
  } = usePGStore();

  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<MaintenanceRequest | null>(null);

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
  const scopedRequests = staffScope.filterByAssignedProperty(
    maintenanceRequests,
    (m) => m.propertyId
  );

  const list = scopedRequests
    .filter((m) =>
      selectedPropertyId === "all" ? true : m.propertyId === selectedPropertyId
    )
    .filter((m) => (statusFilter === "all" ? true : m.status === statusFilter))
    .filter((m) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        m.requestCode.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
      );
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Maintenance Management
            </h1>
            {staffScope.isStaff && (
              <Badge variant="warning">DEMO Property Scope</Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Track repairs, technician assignments, estimated vs actual costs
          </p>
        </div>
        <Button
          size="sm"
          disabled={staffScope.isStaff && scopedProperties.length === 0}
          onClick={() => setAddOpen(true)}
        >
          <Plus className="h-4 w-4" /> New Request
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search maintenance requests"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search request code, category..."
            className="pl-9 h-9"
          />
        </div>
        <Select
          aria-label="Filter maintenance status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 w-40"
        >
          <option value="all">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </Select>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No maintenance requests"
          description="Create a maintenance ticket to assign staff and track repair costs."
        />
      ) : (
        <div className="space-y-2.5">
          {list.map((m) => {
            const prop = properties.find((p) => p.id === m.propertyId);
            const room = rooms.find((r) => r.id === m.roomId);
            return (
              <Card key={m.id}>
                <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-slate-400">
                        {m.requestCode}
                      </span>
                      <p className="text-sm font-semibold text-slate-900">
                        {m.category}
                      </p>
                      <Badge
                        variant={
                          m.priority === "Urgent" || m.priority === "High"
                            ? "destructive"
                            : "default"
                        }
                      >
                        {m.priority}
                      </Badge>
                      <Badge
                        variant={
                          m.status === "Completed"
                            ? "success"
                            : m.status === "In Progress"
                            ? "info"
                            : m.status === "Cancelled"
                            ? "default"
                            : "warning"
                        }
                      >
                        {m.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{m.description}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {prop?.name}
                      {room ? ` • Room ${room.roomNumber}` : ""} • Created{" "}
                      {formatDateIN(m.createdDate)}
                      {m.assignedTo ? ` • Assigned: ${m.assignedTo}` : ""}
                      {m.estimatedCost !== undefined
                        ? ` • Est: ${formatINR(m.estimatedCost)}`
                        : ""}
                      {m.actualCost !== undefined
                        ? ` • Actual: ${formatINR(m.actualCost)}`
                        : ""}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditing(m)}
                  >
                    Update
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="New Maintenance Request"
      >
        {addOpen && <MaintenanceForm onClose={() => setAddOpen(false)} />}
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Update ${editing?.requestCode ?? ""}`}
        maxWidth="sm"
      >
        {editing && (
          <UpdateMaintenanceForm
            key={editing.id}
            req={editing}
            onClose={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}
