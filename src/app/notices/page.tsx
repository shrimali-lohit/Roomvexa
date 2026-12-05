"use client";

import React, { useState } from "react";
import { Archive, Megaphone, Plus, Search } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatDateIN } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";

function CreateNoticeForm({ onClose }: { onClose: () => void }) {
  const { role, demoStaffId, staff, properties, createNotice } = usePGStore();
  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });
  const scopedProperties = staffScope.scopedProperties;

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [propertyId, setPropertyId] = useState(
    staffScope.isStaff ? scopedProperties[0]?.id ?? "" : "all"
  );
  const effectivePropId = staffScope.isStaff
    ? staffScope.isPropertyAssigned(propertyId)
      ? propertyId
      : scopedProperties[0]?.id ?? ""
    : propertyId;
  const [targetTenants, setTargetTenants] = useState("All Tenants");
  const [publishDate, setPublishDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [expiryDate, setExpiryDate] = useState("");
  const [message, setMessage] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          staffScope.isStaff &&
          (!effectivePropId || !staffScope.isPropertyAssigned(effectivePropId))
        ) {
          return;
        }
        const ok = createNotice({
          propertyId: effectivePropId,
          title,
          message,
          category,
          targetTenants,
          publishDate,
          expiryDate: expiryDate || undefined,
        });
        if (ok) onClose();
      }}
    >
      <FormField label="Notice Title" required>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Monthly Rent Reminder"
          required
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Category">
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="General">General</option>
            <option value="Rent & Billing">Rent & Billing</option>
            <option value="Maintenance">Maintenance</option>
            <option value="House Rules">House Rules</option>
            <option value="Event">Event</option>
          </Select>
        </FormField>
        <FormField label="Target Property">
          <Select
            value={effectivePropId}
            onChange={(e) => setPropertyId(e.target.value)}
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
        </FormField>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <FormField label="Target Tenants">
          <Input
            value={targetTenants}
            onChange={(e) => setTargetTenants(e.target.value)}
          />
        </FormField>
        <FormField label="Publish Date">
          <Input
            type="date"
            value={publishDate}
            onChange={(e) => setPublishDate(e.target.value)}
          />
        </FormField>
        <FormField label="Expiry Date">
          <Input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
          />
        </FormField>
      </div>

      <FormField label="Description" required>
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write notice details for tenants..."
          required
        />
      </FormField>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Publish Notice</Button>
      </div>
    </form>
  );
}

export default function NoticesPage() {
  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    notices,
    properties,
    selectedPropertyId,
    toggleNoticeArchive,
  } = usePGStore();

  const [statusFilter, setStatusFilter] = useState<"Active" | "Archived" | "all">(
    "Active"
  );
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);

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

  const scopedNotices = staffScope.isStaff
    ? scopedProperties.length === 0
      ? []
      : notices.filter(
          (n) =>
            n.propertyId === "all" ||
            staffScope.isPropertyAssigned(n.propertyId)
        )
    : notices;

  const list = scopedNotices
    .filter((n) =>
      selectedPropertyId === "all"
        ? true
        : n.propertyId === "all" || n.propertyId === selectedPropertyId
    )
    .filter((n) =>
      statusFilter === "all" ? true : (n.status ?? "Active") === statusFilter
    )
    .filter((n) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q)
      );
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Notices &amp; Announcements
            </h1>
            {staffScope.isStaff && (
              <Badge variant="warning">DEMO Property Scope</Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Internal PG notice board for tenants and caretakers
          </p>
        </div>
        <Button
          size="sm"
          disabled={staffScope.isStaff && scopedProperties.length === 0}
          onClick={() => setAddOpen(true)}
        >
          <Plus className="h-4 w-4" /> Create Notice
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search notices"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notices..."
            className="pl-9 h-9"
          />
        </div>
        <div className="flex gap-1.5">
          {(["Active", "Archived", "all"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
                statusFilter === tab
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              {tab === "all" ? "All" : tab}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No notices found"
          description="Create a new announcement to share updates with tenants."
        />
      ) : (
        <div className="space-y-3">
          {list.map((n) => {
            const prop =
              n.propertyId === "all"
                ? "All Properties"
                : properties.find((p) => p.id === n.propertyId)?.name ?? "PG";
            const status = n.status ?? "Active";

            return (
              <Card key={n.id}>
                <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {n.title}
                      </p>
                      <Badge variant={status === "Active" ? "success" : "default"}>
                        {status}
                      </Badge>
                      {n.category && <Badge variant="info">{n.category}</Badge>}
                    </div>
                    <p className="text-xs text-slate-600">{n.message}</p>
                    <p className="text-[11px] text-slate-400">
                      Target: {prop} ({n.targetTenants ?? "All Tenants"}) •
                      Published {formatDateIN(n.publishDate ?? n.createdAt)}
                      {n.expiryDate
                        ? ` • Expires ${formatDateIN(n.expiryDate)}`
                        : ""}
                    </p>
                  </div>
                  {(!staffScope.isStaff ||
                    staffScope.isPropertyAssigned(n.propertyId)) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleNoticeArchive(n.id)}
                    >
                      <Archive className="h-3.5 w-3.5" />
                      {status === "Active" ? "Archive" : "Restore"}
                    </Button>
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
        title="Create Notice"
      >
        {addOpen && <CreateNoticeForm onClose={() => setAddOpen(false)} />}
      </Modal>
    </div>
  );
}
