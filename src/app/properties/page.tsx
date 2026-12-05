"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Building2,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { SUBSCRIPTION_PLANS } from "@/config/plans";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatINR } from "@/lib/utils";
import { Property, PropertyStatus, PropertyType } from "@/types/pg";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";

export default function PropertiesPage() {
  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    planId,
    properties,
    rooms,
    beds,
    tenants,
    addProperty,
    updateProperty,
    deleteProperty,
  } = usePGStore();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProp, setEditingProp] = useState<Property | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [stateName, setStateName] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<PropertyType>("Men's PG");
  const [floors, setFloors] = useState("3");
  const [status, setStatus] = useState<PropertyStatus>("Active");
  const [managerName, setManagerName] = useState("");
  const [managerPhone, setManagerPhone] = useState("+91 ");

  const currentPlan = SUBSCRIPTION_PLANS[planId];
  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });
  const isStaff = staffScope.isStaff;
  const activeStaff = staffScope.activeStaff;
  const scopedProperties = staffScope.scopedProperties;

  const filteredProperties = scopedProperties
    .filter((p) => (typeFilter === "all" ? true : p.type === typeFilter))
    .filter((p) => (statusFilter === "all" ? true : p.status === statusFilter))
    .filter((p) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q)
      );
    });

  const openAdd = () => {
    setEditingProp(null);
    setName("");
    setAddress("");
    setCity("Bengaluru");
    setStateName("Karnataka");
    setPinCode("");
    setDescription("");
    setType("Men's PG");
    setFloors("3");
    setStatus("Active");
    setManagerName("");
    setManagerPhone("+91 ");
    setModalOpen(true);
  };

  const openEdit = (p: Property) => {
    setEditingProp(p);
    setName(p.name);
    setAddress(p.address);
    setCity(p.city);
    setStateName(p.state ?? "");
    setPinCode(p.pinCode ?? "");
    setDescription(p.description ?? "");
    setType(p.type);
    setFloors(String(p.totalFloors));
    setStatus(p.status);
    setManagerName(p.managerName);
    setManagerPhone(p.managerPhone);
    setModalOpen(true);
  };

  if (!hydrated) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Properties &amp; Buildings
            </h1>
            {isStaff ? (
              <Badge variant="warning">
                DEMO Property Scope • {scopedProperties.length} Assigned
              </Badge>
            ) : (
              <Badge variant="success">
                {properties.length}/{currentPlan.maxProperties} Used
              </Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            {isStaff
              ? `Assigned properties for ${activeStaff?.name ?? "Staff"} (UI-only demo scope)`
              : `Manage properties, floors, rooms, and beds (${currentPlan.name} plan: up to ${currentPlan.maxRoomsPerProperty} rooms/property)`}
          </p>
        </div>

        {!isStaff && (
          <Button size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Add Property
          </Button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search properties"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search property name, city, area..."
            className="pl-9 h-9"
          />
        </div>
        <div className="flex gap-2">
          <Select
            aria-label="Filter by property type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 w-36"
          >
            <option value="all">All Types</option>
            <option value="Men's PG">Men&apos;s PG</option>
            <option value="Ladies PG">Ladies PG</option>
            <option value="Co-living PG">Co-living PG</option>
          </Select>
          <Select
            aria-label="Filter by property status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 w-36"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Inactive">Inactive</option>
          </Select>
        </div>
      </div>

      {/* Property Cards */}
      {isStaff && scopedProperties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No assigned properties"
          description={`${
            activeStaff?.name ?? "This staff member"
          } currently has no assigned properties in Demo Mode.`}
        />
      ) : filteredProperties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No matching properties"
          description={
            isStaff
              ? "Adjust your search/filters to view assigned properties."
              : "Adjust your search/filters or add a new PG property."
          }
          action={
            !isStaff ? (
              <Button size="sm" onClick={openAdd}>
                <Plus className="h-4 w-4" /> Add Property
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProperties.map((p) => {
            const pRooms = rooms.filter((r) => r.propertyId === p.id);
            const pBeds = beds.filter((b) => b.propertyId === p.id);
            const occupied = pBeds.filter((b) => b.status === "Occupied").length;
            const vacant = pBeds.filter((b) => b.status === "Vacant").length;
            const occPct =
              pBeds.length > 0 ? Math.round((occupied / pBeds.length) * 100) : 0;
            const activeTenants = tenants.filter(
              (t) =>
                t.propertyId === p.id &&
                (t.status === "Active" || t.status === "Checkout Pending")
            );
            const monthlyCollected = activeTenants.reduce(
              (sum, t) => sum + t.rentPaidThisMonth,
              0
            );

            return (
              <Card key={p.id} className="flex flex-col justify-between">
                <div>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Building2 className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                        {p.name}
                      </CardTitle>
                      <Badge
                        variant={
                          p.status === "Active"
                            ? "success"
                            : p.status === "Maintenance"
                            ? "warning"
                            : "default"
                        }
                      >
                        {p.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {p.address}, {p.city}
                      {p.state ? `, ${p.state}` : ""}
                      {p.pinCode ? ` - ${p.pinCode}` : ""}
                    </p>
                  </CardHeader>

                  <CardContent className="space-y-3 text-xs text-slate-600">
                    {p.description && (
                      <p className="text-slate-500 line-clamp-2">{p.description}</p>
                    )}

                    {/* Occupancy & Revenue Stats */}
                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center">
                      <div>
                        <p className="text-[10px] text-slate-500">Rooms</p>
                        <p className="text-sm font-bold text-slate-900">
                          {pRooms.length}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500">Beds (Occ/Vac)</p>
                        <p className="text-sm font-bold text-slate-900">
                          {occupied}/{vacant}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500">Occupancy</p>
                        <p className="text-sm font-bold text-[#1D4ED8]">
                          {occPct}%
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          Active Tenants
                        </span>
                        <span className="font-semibold text-slate-900">
                          {activeTenants.length}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-slate-400" />
                          Rent Collected (Nov)
                        </span>
                        <span className="font-semibold text-emerald-700">
                          {formatINR(monthlyCollected)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-1 border-t border-slate-100">
                        <span>
                          {p.type} • {p.totalFloors} Floors • {p.managerName}
                        </span>
                        <a
                          href={`tel:${p.managerPhone}`}
                          className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-2 py-1 rounded-lg text-emerald-700 font-medium leading-snug hover:bg-emerald-50"
                        >
                          <Phone className="h-3 w-3" /> Call
                        </a>
                      </div>
                    </div>
                  </CardContent>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 sm:px-5">
                  <Link
                    href={`/properties/${p.id}`}
                    className={buttonVariants({ size: "sm", variant: "default" })}
                  >
                    Rooms &amp; Beds <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {!isStaff && (
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit ${p.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => setDeleteTarget(p)}
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Property Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProp ? "Edit Property" : "Add PG Property"}
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const ok = editingProp
              ? updateProperty(editingProp.id, {
                  name,
                  address,
                  city,
                  state: stateName,
                  pinCode,
                  description,
                  type,
                  totalFloors: Number(floors) || 1,
                  status,
                  managerName,
                  managerPhone,
                })
              : addProperty({
                  name,
                  address,
                  city,
                  state: stateName,
                  pinCode,
                  description,
                  type,
                  totalFloors: Number(floors) || 1,
                  managerName,
                  managerPhone,
                });
            if (ok) setModalOpen(false);
          }}
        >
          <FormField label="Property Name" required>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Annapurna Executive PG"
              required
            />
          </FormField>
          <FormField label="Address" required>
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </FormField>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="City" required>
              <Input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </FormField>
            <FormField label="State">
              <Input
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Karnataka"
              />
            </FormField>
            <FormField label="PIN Code">
              <Input
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="560034"
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <FormField label="PG Type">
              <Select
                value={type}
                onChange={(e) => setType(e.target.value as PropertyType)}
              >
                <option value="Men's PG">Men&apos;s PG</option>
                <option value="Ladies PG">Ladies PG</option>
                <option value="Co-living PG">Co-living PG</option>
              </Select>
            </FormField>
            <FormField label="Total Floors">
              <Input
                type="number"
                min={1}
                value={floors}
                onChange={(e) => setFloors(e.target.value)}
              />
            </FormField>
            {editingProp && (
              <FormField label="Status">
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PropertyStatus)}
                >
                  <option value="Active">Active</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Inactive">Inactive</option>
                </Select>
              </FormField>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Manager Name">
              <Input
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
              />
            </FormField>
            <FormField label="Manager Phone">
              <Input
                value={managerPhone}
                onChange={(e) => setManagerPhone(e.target.value)}
              />
            </FormField>
          </div>
          <FormField label="Description">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Amenities, nearby landmarks, food details..."
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingProp ? "Save Changes" : "Add Property"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteProperty(deleteTarget.id);
        }}
        title="Delete Property"
        description={`Are you sure you want to delete "${deleteTarget?.name ?? ""}"? Properties with active tenants or occupied beds cannot be deleted.`}
        confirmLabel="Delete Property"
      />
    </div>
  );
}
