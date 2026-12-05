"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  Bot,
  CalendarClock,
  ClipboardCheck,
  IndianRupee,
  Megaphone,
  MessageSquareWarning,
  Plus,
  ShieldAlert,
  UserPlus,
  Users,
  Wrench,
} from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import {
  formatDateIN,
  formatINR,
  getTenantBalance,
  getTenantRentStatus,
} from "@/lib/utils";
import {
  QuickActionModals,
  QuickActionType,
} from "@/components/dashboard/quick-action-modals";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";

export function StaffOperationsDashboard() {
  const {
    role,
    demoStaffId,
    setDemoStaffId,
    staff,
    properties,
    rooms,
    beds,
    tenants,
    complaints,
    maintenanceRequests,
    notices,
    selectedPropertyId,
  } = usePGStore();

  const [activeAction, setActiveAction] = useState<QuickActionType>(null);
  const [preselectedTenantId, setPreselectedTenantId] = useState<
    string | undefined
  >();

  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });
  const activeStaff = staffScope.activeStaff;
  const assignedSet = new Set(staffScope.assignedPropertyIds);
  const assignedProperties = staffScope.scopedProperties;

  const filterProp = <T extends { propertyId: string }>(items: T[]) =>
    staffScope
      .filterByAssignedProperty(items, (item) => item.propertyId)
      .filter(
        (item) =>
          selectedPropertyId === "all" || item.propertyId === selectedPropertyId
      );

  const selectedProperty =
    selectedPropertyId === "all"
      ? null
      : assignedProperties.find((p) => p.id === selectedPropertyId) ?? null;

  const visibleProperties =
    selectedPropertyId === "all"
      ? assignedProperties
      : assignedProperties.filter((p) => p.id === selectedPropertyId);
  const visibleRooms = filterProp(rooms);
  const visibleBeds = filterProp(beds);
  const visibleTenants = filterProp(tenants);
  const visibleComplaints = filterProp(complaints);
  const visibleMaintenance = filterProp(maintenanceRequests);
  const visibleNotices = notices.filter(
    (n) =>
      n.status !== "Archived" &&
      assignedProperties.length > 0 &&
      (n.propertyId === "all" || assignedSet.has(n.propertyId)) &&
      (selectedPropertyId === "all" ||
        n.propertyId === "all" ||
        n.propertyId === selectedPropertyId)
  );

  const occupiedBeds = visibleBeds.filter((b) => b.status === "Occupied").length;
  const vacantBeds = visibleBeds.filter((b) => b.status === "Vacant").length;
  const maintenanceBeds = visibleBeds.filter(
    (b) => b.status === "Maintenance"
  ).length;
  const occupancyPct =
    visibleBeds.length > 0
      ? Math.round((occupiedBeds / visibleBeds.length) * 100)
      : 0;

  const checkInOutTenants = visibleTenants.filter(
    (t) =>
      t.status === "Upcoming" ||
      t.status === "Notice Period" ||
      t.status === "Checkout Pending"
  );

  const rentFollowUpTenants = visibleTenants
    .filter((t) => t.status !== "Checked Out")
    .map((t) => ({
      tenant: t,
      status: getTenantRentStatus(t),
      balance: getTenantBalance(t),
    }))
    .filter((item) => item.status === "Pending" || item.status === "Overdue")
    .sort((a, b) => b.balance - a.balance);

  const openComplaints = visibleComplaints.filter(
    (c) => c.status === "Open" || c.status === "Pending" || c.status === "In Progress"
  );
  const openMaintenance = visibleMaintenance.filter(
    (m) => m.status === "Open" || m.status === "In Progress"
  );

  const staffQuickActions: {
    id: Exclude<QuickActionType, null>;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    primary?: boolean;
  }[] = [
    { id: "collect_rent", label: "Collect Rent", icon: IndianRupee, primary: true },
    { id: "add_tenant", label: "Add Tenant", icon: Users },
    { id: "add_enquiry", label: "Add Enquiry", icon: UserPlus },
    { id: "create_notice", label: "Create Notice", icon: Megaphone },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          selectedProperty
            ? `${selectedProperty.name} — Operations`
            : "Staff Operations Dashboard"
        }
        description="Daily room occupancy, check-ins/check-outs, rent follow-ups & complaints"
        badge={<Badge variant="warning">DEMO Property Scope</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {staff.length > 0 && (
              <Select
                aria-label="Select demo staff member"
                value={activeStaff?.id ?? ""}
                onChange={(e) => {
                  setDemoStaffId(e.target.value);
                  setActiveAction(null);
                  setPreselectedTenantId(undefined);
                }}
                className="h-9 text-xs w-56"
              >
                {!activeStaff && (
                  <option value="" disabled>
                    No demo staff selected
                  </option>
                )}
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    Viewing as: {s.name} ({s.role})
                  </option>
                ))}
              </Select>
            )}
            <Link
              href="/assistant"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "w-full sm:w-auto",
              })}
            >
              <Bot className="h-4 w-4 text-[#1D4ED8]" />
              AI &amp; Help Assistant
            </Link>
          </div>
        }
      />

      {/* Scope Clarification Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
        <p>
          <strong>DEMO Property Scope (Local Demo Store):</strong>{" "}
          {activeStaff ? (
            <>
              Showing operational data for{" "}
              <span className="font-semibold">{activeStaff.name}</span> (
              {assignedProperties.length > 0
                ? assignedProperties.map((p) => p.name).join(", ")
                : "No assigned properties"}
              ).
            </>
          ) : (
            "No demo staff profile selected."
          )}{" "}
          This is a local demo preview filter, not backend authorization.
        </p>
      </div>

      {assignedProperties.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No assigned properties"
          description={`${
            activeStaff?.name ?? "This staff member"
          } currently has no assigned properties in the local demo store.`}
        />
      ) : (
        <>

      {/* Staff-Permitted Quick Actions */}
      <div className="flex flex-wrap gap-2">
        {staffQuickActions.map((qa) => {
          const Icon = qa.icon;
          return (
            <Button
              key={qa.id}
              variant={qa.primary ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setPreselectedTenantId(undefined);
                setActiveAction(qa.id);
              }}
              className="h-9"
            >
              <Icon className="h-3.5 w-3.5" />
              {qa.label}
              {!qa.primary && <Plus className="h-3 w-3 opacity-60" />}
            </Button>
          );
        })}
      </div>

      {/* Operational KPI Cards (No Owner Profit / Expense / Revenue Totals) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Bed Occupancy
              </span>
              <BedDouble className="h-4 w-4 text-[#1D4ED8]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {occupancyPct}%{" "}
              <span className="text-xs font-medium text-[#1D4ED8]">
                ({occupiedBeds}/{visibleBeds.length})
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {vacantBeds} Vacant • {visibleRooms.length} Rooms
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Check-In / Out Queue
              </span>
              <ClipboardCheck className="h-4 w-4 text-[#1D4ED8]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {checkInOutTenants.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Upcoming, notice &amp; checkout pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Rent Follow-Ups
              </span>
              <CalendarClock className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {rentFollowUpTenants.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Residents with pending/overdue dues
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Open Issues
              </span>
              <MessageSquareWarning className="h-4 w-4 text-red-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {openComplaints.length + openMaintenance.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {openComplaints.length} Complaints • {openMaintenance.length}{" "}
              Maintenance
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Operational Grids */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Occupancy & Room Status by Property */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">
                  Occupancy &amp; Room Status
                </CardTitle>
                <CardDescription>
                  Live bed availability across{" "}
                  {selectedProperty ? selectedProperty.name : "demo properties"}
                </CardDescription>
              </div>
              <Link
                href="/properties"
                className="text-xs font-medium text-[#1D4ED8] hover:underline"
              >
                View Rooms
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {visibleProperties.map((prop) => {
              const propBeds = visibleBeds.filter((b) => b.propertyId === prop.id);
              const occ = propBeds.filter((b) => b.status === "Occupied").length;
              const vac = propBeds.filter((b) => b.status === "Vacant").length;
              const res = propBeds.filter((b) => b.status === "Reserved").length;
              return (
                <div
                  key={prop.id}
                  className="flex flex-col gap-1.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      {prop.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {prop.city} • {propBeds.length} total beds
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="success">{occ} Occupied</Badge>
                    <Badge variant="info">{vac} Vacant</Badge>
                    {res > 0 && <Badge variant="warning">{res} Reserved</Badge>}
                  </div>
                </div>
              );
            })}
            {maintenanceBeds > 0 && (
              <p className="text-[11px] text-amber-700">
                {maintenanceBeds} bed(s) currently marked under Maintenance.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Tenant Check-In / Check-Out Operational Info */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">
                  Check-Ins &amp; Check-Outs
                </CardTitle>
                <CardDescription>
                  Upcoming arrivals, notice period &amp; pending checkouts
                </CardDescription>
              </div>
              <Link
                href="/tenants"
                className="text-xs font-medium text-[#1D4ED8] hover:underline"
              >
                All Tenants
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {checkInOutTenants.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                No upcoming check-ins or pending check-outs right now.
              </p>
            ) : (
              checkInOutTenants.slice(0, 5).map((t) => {
                const room = rooms.find((r) => r.id === t.roomId);
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/tenants/${t.id}`}
                        className="font-semibold text-slate-900 hover:text-[#1D4ED8] truncate block"
                      >
                        {t.fullName}
                      </Link>
                      <p className="text-[11px] text-slate-500">
                        Room {room?.roomNumber ?? "—"} •{" "}
                        {t.status === "Upcoming"
                          ? `Move-in ${formatDateIN(t.joiningDate)}`
                          : t.expectedCheckOutDate
                          ? `Checkout ${formatDateIN(t.expectedCheckOutDate)}`
                          : "Checkout action needed"}
                      </p>
                    </div>
                    <Badge
                      variant={
                        t.status === "Upcoming"
                          ? "info"
                          : t.status === "Checkout Pending"
                          ? "destructive"
                          : "warning"
                      }
                    >
                      {t.status}
                    </Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Rent Follow-Up Tasks */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">Rent Follow-Up Tasks</CardTitle>
                <CardDescription>
                  Residents with pending or overdue rent due
                </CardDescription>
              </div>
              <Link
                href="/rent"
                className="text-xs font-medium text-[#1D4ED8] hover:underline"
              >
                Rent Register
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {rentFollowUpTenants.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                All active residents are up to date on rent.
              </p>
            ) : (
              rentFollowUpTenants.slice(0, 5).map(({ tenant, status, balance }) => {
                const room = rooms.find((r) => r.id === tenant.roomId);
                return (
                  <div
                    key={tenant.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {tenant.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Room {room?.roomNumber ?? "—"} • Due {tenant.dueDay}th •{" "}
                        <span className="font-medium text-slate-700">
                          {formatINR(balance)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge
                        variant={status === "Overdue" ? "destructive" : "warning"}
                      >
                        {status}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setPreselectedTenantId(tenant.id);
                          setActiveAction("collect_rent");
                        }}
                      >
                        Collect
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Open Complaints & Maintenance */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">
                  Open Complaints &amp; Maintenance
                </CardTitle>
                <CardDescription>
                  Active resident tickets and repair tasks
                </CardDescription>
              </div>
              <div className="flex items-center gap-3 text-xs font-medium">
                <Link
                  href="/complaints"
                  className="text-[#1D4ED8] hover:underline"
                >
                  Complaints
                </Link>
                <Link
                  href="/maintenance"
                  className="text-[#1D4ED8] hover:underline flex items-center gap-1"
                >
                  <Wrench className="h-3 w-3" />
                  Maintenance
                </Link>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {openComplaints.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                No open resident complaints.
              </p>
            ) : (
              openComplaints.slice(0, 4).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">
                      {c.category} • Room {c.roomNumber} ({c.bedLabel})
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {c.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge
                      variant={
                        c.priority === "Urgent" || c.priority === "High"
                          ? "destructive"
                          : "warning"
                      }
                    >
                      {c.priority}
                    </Badge>
                    <Badge variant="info">{c.status}</Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Notices & Operational Announcements */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm">
                Active Notices &amp; Operational Tasks
              </CardTitle>
              <CardDescription>
                Current resident announcements and property notices
              </CardDescription>
            </div>
            <Link
              href="/notices"
              className="text-xs font-medium text-[#1D4ED8] hover:underline"
            >
              Manage Notices
            </Link>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {visibleNotices.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">
              No active notices published.
            </p>
          ) : (
            visibleNotices.slice(0, 4).map((n) => (
              <div
                key={n.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{n.title}</p>
                  <p className="mt-0.5 text-slate-600 line-clamp-2">
                    {n.message}
                  </p>
                </div>
                {n.category && (
                  <Badge variant="default" className="shrink-0">
                    {n.category}
                  </Badge>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
        </>
      )}

      {/* Staff Quick Action Modals */}
      <QuickActionModals
        activeAction={activeAction}
        preselectedTenantId={preselectedTenantId}
        onClose={() => {
          setActiveAction(null);
          setPreselectedTenantId(undefined);
        }}
      />
    </div>
  );
}
