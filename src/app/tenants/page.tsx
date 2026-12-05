"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Eye,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Search,
  Users,
} from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatINR } from "@/lib/utils";
import { Tenant } from "@/types/pg";
import { CheckInModal } from "@/components/tenants/check-in-modal";
import { CheckOutModal } from "@/components/tenants/check-out-modal";
import { TenantFormModal } from "@/components/tenants/tenant-form-modal";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { DashboardSkeleton } from "@/components/ui/skeleton";

export default function TenantsPage() {
  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    tenants,
    properties,
    rooms,
    beds,
    selectedPropertyId,
  } = usePGStore();

  const [search, setSearch] = useState("");
  const [propertyFilter, setPropertyFilter] = useState<string>(
    selectedPropertyId
  );
  const [genderFilter, setGenderFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [checkoutTarget, setCheckoutTarget] = useState<Tenant | null>(null);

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

  const effectivePropFilter = staffScope.isStaff
    ? staffScope.isPropertyAssigned(propertyFilter)
      ? propertyFilter
      : staffScope.isPropertyAssigned(selectedPropertyId)
      ? selectedPropertyId
      : scopedProperties[0]?.id ?? ""
    : propertyFilter !== "all"
    ? propertyFilter
    : selectedPropertyId;

  const list = scopedTenants
    .filter((t) =>
      staffScope.isStaff
        ? Boolean(effectivePropFilter) && t.propertyId === effectivePropFilter
        : effectivePropFilter === "all"
        ? true
        : t.propertyId === effectivePropFilter
    )
    .filter((t) =>
      genderFilter === "all" ? true : (t.gender ?? "Male") === genderFilter
    )
    .filter((t) => (statusFilter === "all" ? true : t.status === statusFilter))
    .filter((t) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        t.fullName.toLowerCase().includes(q) ||
        t.phone.toLowerCase().includes(q) ||
        t.tenantCode.toLowerCase().includes(q)
      );
    });

  const statusBadgeVariant = (status: Tenant["status"]) => {
    if (status === "Active") return "success";
    if (status === "Notice Period" || status === "Checkout Pending")
      return "warning";
    if (status === "Upcoming") return "info";
    return "default";
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Tenants
            </h1>
            <Badge variant="success">{list.length} Shown</Badge>
            {staffScope.isStaff && (
              <Badge variant="warning">DEMO Property Scope</Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Manage tenant profiles, check-ins, room/bed assignments, and check-outs
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={staffScope.isStaff && scopedProperties.length === 0}
            onClick={() => setCheckInOpen(true)}
          >
            <LogIn className="h-4 w-4 text-[#1D4ED8]" />
            Check In
          </Button>
          <Button
            size="sm"
            disabled={staffScope.isStaff && scopedProperties.length === 0}
            onClick={() => {
              setEditingTenant(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Tenant
          </Button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search tenants"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, tenant code..."
            className="pl-9 h-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            aria-label="Filter by property"
            value={effectivePropFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            disabled={staffScope.isStaff && scopedProperties.length === 0}
            className="h-9 w-full sm:w-44"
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
          <Select
            aria-label="Filter by gender"
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="h-9 flex-1 min-w-[130px] sm:flex-none sm:w-32"
          >
            <option value="all">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </Select>
          <Select
            aria-label="Filter by tenant status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 flex-1 min-w-[140px] sm:flex-none sm:w-40"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Notice Period">Notice Period</option>
            <option value="Checkout Pending">Checkout Pending</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Checked Out">Checked Out</option>
          </Select>
        </div>
      </div>

      {/* Empty State */}
      {staffScope.isStaff && scopedProperties.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No assigned properties"
          description="No properties are assigned to your active demo staff profile."
        />
      ) : list.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No tenants found"
          description="Try adjusting your search or filters, or add/check in a new tenant."
          action={
            <Button
              size="sm"
              onClick={() => {
                setEditingTenant(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Add Tenant
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Tenant</th>
                    <th className="px-4 py-3 font-medium">Phone</th>
                    <th className="px-4 py-3 font-medium">Property</th>
                    <th className="px-4 py-3 font-medium">Room / Bed</th>
                    <th className="px-4 py-3 font-medium">Rent</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {list.map((t) => {
                    const prop = properties.find((p) => p.id === t.propertyId);
                    const room = rooms.find((r) => r.id === t.roomId);
                    const bed = beds.find((b) => b.id === t.bedId);
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <Link
                            href={`/tenants/${t.id}`}
                            className="font-semibold text-slate-900 hover:text-[#1D4ED8]"
                          >
                            {t.fullName}
                          </Link>
                          <p className="text-[11px] font-mono text-slate-400">
                            {t.tenantCode}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{t.phone}</td>
                        <td className="px-4 py-3 text-slate-600">
                          {prop?.name ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          Room {room?.roomNumber ?? "—"} • {bed?.label ?? "—"}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {formatINR(t.monthlyRent)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={statusBadgeVariant(t.status)}>
                            {t.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Link
                              href={`/tenants/${t.id}`}
                              className={buttonVariants({
                                size: "sm",
                                variant: "outline",
                              })}
                              aria-label={`View ${t.fullName}`}
                            >
                              <Eye className="h-3.5 w-3.5" /> View
                            </Link>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingTenant(t);
                                setFormOpen(true);
                              }}
                              aria-label={`Edit ${t.fullName}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            {t.status !== "Checked Out" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-amber-700 hover:bg-amber-50"
                                onClick={() => setCheckoutTarget(t)}
                                aria-label={`Check out ${t.fullName}`}
                              >
                                <LogOut className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {list.map((t) => {
              const prop = properties.find((p) => p.id === t.propertyId);
              const room = rooms.find((r) => r.id === t.roomId);
              const bed = beds.find((b) => b.id === t.bedId);
              return (
                <Card key={t.id}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/tenants/${t.id}`}
                          className="inline-flex items-center min-h-[36px] py-1 text-sm font-semibold leading-snug text-slate-900 hover:text-[#1D4ED8]"
                        >
                          {t.fullName}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {t.tenantCode} • {t.phone}
                        </p>
                      </div>
                      <Badge variant={statusBadgeVariant(t.status)}>
                        {t.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600">
                      {prop?.name ?? "—"} • Room {room?.roomNumber ?? "—"} (
                      {bed?.label ?? "—"})
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-xs font-bold text-slate-900">
                        {formatINR(t.monthlyRent)}/mo
                      </span>
                      <div className="flex gap-1.5">
                        <Link
                          href={`/tenants/${t.id}`}
                          className={buttonVariants({
                            size: "sm",
                            variant: "outline",
                          })}
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingTenant(t);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        {t.status !== "Checked Out" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-amber-700 hover:bg-amber-50"
                            onClick={() => setCheckoutTarget(t)}
                          >
                            <LogOut className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      <TenantFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTenant(null);
        }}
        editingTenant={editingTenant}
      />

      <CheckInModal open={checkInOpen} onClose={() => setCheckInOpen(false)} />

      <CheckOutModal
        tenant={checkoutTarget}
        onClose={() => setCheckoutTarget(null)}
      />
    </div>
  );
}
