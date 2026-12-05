"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BedDouble,
  Building2,
  DoorOpen,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { formatDateIN, formatINR } from "@/lib/utils";
import {
  Bed,
  BedStatus,
  Room,
  RoomStatus,
  RoomType,
  SharingType,
} from "@/types/pg";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";

const FACILITY_OPTIONS = [
  "Wi-Fi",
  "Attached Bath",
  "Wardrobe",
  "Geyser",
  "Balcony",
  "Study Table",
];

export default function PropertyDetailPage() {
  const params = useParams<{ id: string }>();
  const propertyId = params.id;

  const {
    hydrated,
    role,
    demoStaffId,
    staff,
    properties,
    rooms,
    beds,
    tenants,
    addRoom,
    updateRoom,
    deleteRoom,
    addBed,
    updateBed,
    deleteBed,
  } = usePGStore();

  const property = properties.find((p) => p.id === propertyId);

  const [floorFilter, setFloorFilter] = useState<string>("all");
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deleteRoomTarget, setDeleteRoomTarget] = useState<Room | null>(null);

  // Room form state
  const [rNumber, setRNumber] = useState("");
  const [rBuilding, setRBuilding] = useState("Main Block");
  const [rFloor, setRFloor] = useState("1");
  const [rType, setRType] = useState<RoomType>("Non-AC");
  const [rSharing, setRSharing] = useState<SharingType>("Double");
  const [rTotalBeds, setRTotalBeds] = useState("2");
  const [rRent, setRRent] = useState("9000");
  const [rStatus, setRStatus] = useState<RoomStatus>("Available");
  const [rFacilities, setRFacilities] = useState<string[]>(["Wi-Fi", "Wardrobe"]);

  // Bed modal state
  const [bedModalOpen, setBedModalOpen] = useState(false);
  const [bedTargetRoom, setBedTargetRoom] = useState<Room | null>(null);
  const [editingBed, setEditingBed] = useState<Bed | null>(null);
  const [deleteBedTarget, setDeleteBedTarget] = useState<Bed | null>(null);
  const [bLabel, setBLabel] = useState("");
  const [bCode, setBCode] = useState("");
  const [bRent, setBRent] = useState("");
  const [bStatus, setBStatus] = useState<BedStatus>("Vacant");

  const propertyRooms = useMemo(
    () => rooms.filter((r) => r.propertyId === propertyId),
    [rooms, propertyId]
  );

  const propertyBeds = useMemo(
    () => beds.filter((b) => b.propertyId === propertyId),
    [beds, propertyId]
  );

  const floors = useMemo(() => {
    const set = new Set<number>(propertyRooms.map((r) => r.floor));
    return Array.from(set).sort((a, b) => a - b);
  }, [propertyRooms]);

  const visibleRooms = propertyRooms.filter((r) =>
    floorFilter === "all" ? true : String(r.floor) === floorFilter
  );

  const groupedByFloor = useMemo(() => {
    const map = new Map<number, Room[]>();
    visibleRooms.forEach((r) => {
      const list = map.get(r.floor) ?? [];
      list.push(r);
      map.set(r.floor, list);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [visibleRooms]);

  if (!hydrated) {
    return <DashboardSkeleton />;
  }

  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });

  if (staffScope.isStaff) {
    const activeStaff = staffScope.activeStaff;
    const isAssigned = staffScope.isPropertyAssigned(propertyId);
    if (!isAssigned) {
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
                  This property is not assigned to{" "}
                  <span className="font-semibold">
                    {activeStaff?.name ?? "this staff member"}
                  </span>{" "}
                  in Demo Mode.
                </p>
                <p className="text-[11px] text-slate-400">
                  Demo-mode UI scope only — server authorization is enforced
                  separately by Supabase RLS.
                </p>
              </div>
              <div className="pt-1">
                <Link
                  href="/properties"
                  className={buttonVariants({ variant: "default", size: "sm" })}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Assigned Properties
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }
  }

  if (!property) {
    return (
      <div className="space-y-4">
        <Link
          href="/properties"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" /> Back to Properties
        </Link>
        <EmptyState
          icon={Building2}
          title="Property not found"
          description="This property may have been deleted or does not exist."
        />
      </div>
    );
  }

  const occupiedCount = propertyBeds.filter((b) => b.status === "Occupied").length;
  const vacantCount = propertyBeds.filter((b) => b.status === "Vacant").length;
  const occPct =
    propertyBeds.length > 0
      ? Math.round((occupiedCount / propertyBeds.length) * 100)
      : 0;
  const activeTenantsCount = tenants.filter(
    (t) =>
      t.propertyId === property.id &&
      (t.status === "Active" || t.status === "Checkout Pending")
  ).length;

  const openAddRoom = () => {
    setEditingRoom(null);
    setRNumber("");
    setRBuilding("Main Block");
    setRFloor("1");
    setRType("Non-AC");
    setRSharing("Double");
    setRTotalBeds("2");
    setRRent("9000");
    setRStatus("Available");
    setRFacilities(["Wi-Fi", "Wardrobe"]);
    setRoomModalOpen(true);
  };

  const openEditRoom = (room: Room) => {
    setEditingRoom(room);
    setRNumber(room.roomNumber);
    setRBuilding(room.building ?? "Main Block");
    setRFloor(String(room.floor));
    setRType(room.roomType);
    setRSharing(room.sharingType);
    setRTotalBeds(String(room.totalBeds));
    setRRent(String(room.monthlyRentPerBed));
    setRStatus(room.status);
    setRFacilities(room.facilities ?? []);
    setRoomModalOpen(true);
  };

  const openAddBed = (room: Room) => {
    setBedTargetRoom(room);
    setEditingBed(null);
    const existingCount = beds.filter((b) => b.roomId === room.id).length;
    const nextLetter = "ABCDEFGHIJKL"[existingCount] ?? String(existingCount + 1);
    setBLabel(`Bed ${nextLetter}`);
    setBCode(`${room.roomNumber}-${nextLetter}`);
    setBRent(String(room.monthlyRentPerBed));
    setBStatus("Vacant");
    setBedModalOpen(true);
  };

  const openEditBed = (room: Room, bed: Bed) => {
    setBedTargetRoom(room);
    setEditingBed(bed);
    setBLabel(bed.label);
    setBCode(bed.bedCode ?? "");
    setBRent(String(bed.rent));
    setBStatus(bed.status);
    setBedModalOpen(true);
  };

  const handleSharingChange = (val: SharingType) => {
    setRSharing(val);
    if (val === "Single") setRTotalBeds("1");
    else if (val === "Double") setRTotalBeds("2");
    else if (val === "Triple") setRTotalBeds("3");
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/properties"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Properties
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {property.name}
            </h1>
            <Badge variant="success">{property.type}</Badge>
          </div>
          <p className="text-xs text-slate-500">
            {property.address}, {property.city} • {property.totalFloors} Floors
          </p>
        </div>

        <Button size="sm" onClick={openAddRoom}>
          <Plus className="h-4 w-4" /> Add Room
        </Button>
      </div>

      {/* Property Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Card>
          <CardContent className="p-3.5">
            <p className="text-[11px] text-slate-500">Total Rooms</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {propertyRooms.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <p className="text-[11px] text-slate-500">Total Beds</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {propertyBeds.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <p className="text-[11px] text-slate-500">Occupied / Vacant</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {occupiedCount} / {vacantCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <p className="text-[11px] text-slate-500">Occupancy Rate</p>
            <p className="mt-1 text-lg font-bold text-[#1D4ED8]">{occPct}%</p>
          </CardContent>
        </Card>
        <Card className="col-span-2 sm:col-span-1">
          <CardContent className="p-3.5">
            <p className="text-[11px] text-slate-500">Active Tenants</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {activeTenantsCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Floor Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-600">Floor:</span>
        <button
          type="button"
          onClick={() => setFloorFilter("all")}
          className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
            floorFilter === "all"
              ? "bg-[#1D4ED8] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          All Floors ({propertyRooms.length})
        </button>
        {floors.map((fl) => (
          <button
            key={fl}
            type="button"
            onClick={() => setFloorFilter(String(fl))}
            className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
              floorFilter === String(fl)
                ? "bg-[#1D4ED8] text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {fl === 0 ? "Ground Floor" : `Floor ${fl}`}
          </button>
        ))}
      </div>

      {/* Rooms Grouped by Floor */}
      {groupedByFloor.length === 0 ? (
        <EmptyState
          icon={DoorOpen}
          title="No rooms in this property yet"
          description="Add your first room with Single, Double, Triple, or Custom bed capacity."
          action={
            <Button size="sm" onClick={openAddRoom}>
              <Plus className="h-4 w-4" /> Add Room
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {groupedByFloor.map(([floorNum, floorRooms]) => (
            <div key={floorNum} className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-1.5">
                {floorNum === 0 ? "Ground Floor" : `Floor ${floorNum}`} ({floorRooms.length}{" "}
                {floorRooms.length === 1 ? "room" : "rooms"})
              </h2>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {floorRooms.map((room) => {
                  const roomBeds = beds.filter((b) => b.roomId === room.id);
                  return (
                    <Card key={room.id}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <CardTitle className="flex items-center gap-2 text-base">
                              <DoorOpen className="h-4 w-4 text-[#1D4ED8]" />
                              Room {room.roomNumber}
                              {room.building && (
                                <span className="text-xs font-normal text-slate-500">
                                  ({room.building})
                                </span>
                              )}
                            </CardTitle>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {room.roomType} • {room.sharingType} •{" "}
                              {formatINR(room.monthlyRentPerBed)}/bed
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openAddBed(room)}
                            >
                              <Plus className="h-3.5 w-3.5" /> Bed
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditRoom(room)}
                              aria-label={`Edit Room ${room.roomNumber}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:bg-red-50"
                              onClick={() => setDeleteRoomTarget(room)}
                              aria-label={`Delete Room ${room.roomNumber}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>

                        {room.facilities && room.facilities.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {room.facilities.map((fac) => (
                              <Badge key={fac} variant="default" className="text-[10px]">
                                {fac}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardHeader>

                      <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {roomBeds.map((bed) => {
                          const tenant = tenants.find(
                            (t) => t.id === bed.tenantId && t.status !== "Checked Out"
                          );
                          return (
                            <div
                              key={bed.id}
                              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex flex-col justify-between gap-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-xs font-semibold text-slate-900 flex items-center gap-1">
                                    <BedDouble className="h-3.5 w-3.5 text-[#1D4ED8]" />
                                    {bed.label}
                                  </p>
                                  {bed.bedCode && (
                                    <p className="text-[10px] font-mono text-slate-400">
                                      {bed.bedCode}
                                    </p>
                                  )}
                                </div>
                                <Badge
                                  variant={
                                    bed.status === "Vacant"
                                      ? "success"
                                      : bed.status === "Occupied"
                                      ? "info"
                                      : bed.status === "Reserved"
                                      ? "warning"
                                      : "destructive"
                                  }
                                >
                                  {bed.status}
                                </Badge>
                              </div>

                              <div className="text-[11px] text-slate-600">
                                {tenant ? (
                                  <p className="font-medium text-slate-800 truncate">
                                    {tenant.fullName} • {formatDateIN(bed.moveInDate ?? "")}
                                  </p>
                                ) : (
                                  <p className="text-slate-400">No active tenant</p>
                                )}
                                <p className="font-semibold text-slate-900 mt-0.5">
                                  {formatINR(bed.rent)}/mo
                                </p>
                              </div>

                              <div className="flex justify-end gap-1 border-t border-slate-200/70 pt-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditBed(room, bed)}
                                  className="rounded px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-200 cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteBedTarget(bed)}
                                  className="rounded px-2 py-0.5 text-[11px] font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Room Modal */}
      <Modal
        open={roomModalOpen}
        onClose={() => setRoomModalOpen(false)}
        title={editingRoom ? `Edit Room ${editingRoom.roomNumber}` : "Add New Room"}
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const ok = editingRoom
              ? updateRoom(editingRoom.id, {
                  roomNumber: rNumber,
                  building: rBuilding,
                  floor: Number(rFloor),
                  roomType: rType,
                  sharingType: rSharing,
                  monthlyRentPerBed: Number(rRent),
                  facilities: rFacilities,
                  status: rStatus,
                })
              : addRoom({
                  propertyId: property.id,
                  roomNumber: rNumber,
                  building: rBuilding,
                  floor: Number(rFloor),
                  roomType: rType,
                  sharingType: rSharing,
                  totalBeds: Number(rTotalBeds),
                  monthlyRentPerBed: Number(rRent),
                  facilities: rFacilities,
                });
            if (ok) setRoomModalOpen(false);
          }}
        >
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Room No." required>
              <Input
                value={rNumber}
                onChange={(e) => setRNumber(e.target.value)}
                placeholder="e.g. 202"
                required
              />
            </FormField>
            <FormField label="Building / Block">
              <Input
                value={rBuilding}
                onChange={(e) => setRBuilding(e.target.value)}
                placeholder="Main Block"
              />
            </FormField>
            <FormField label="Floor" required>
              <Input
                type="number"
                min={0}
                value={rFloor}
                onChange={(e) => setRFloor(e.target.value)}
                required
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <FormField label="Room Type">
              <Select
                value={rType}
                onChange={(e) => setRType(e.target.value as RoomType)}
              >
                <option value="Non-AC">Non-AC</option>
                <option value="AC">AC</option>
              </Select>
            </FormField>
            <FormField label="Sharing Type">
              <Select
                value={rSharing}
                onChange={(e) => handleSharingChange(e.target.value as SharingType)}
              >
                <option value="Single">Single</option>
                <option value="Double">Double</option>
                <option value="Triple">Triple</option>
                <option value="Custom">Custom</option>
              </Select>
            </FormField>
            {!editingRoom ? (
              <FormField label="Total Beds" required>
                <Input
                  type="number"
                  min={1}
                  max={12}
                  value={rTotalBeds}
                  onChange={(e) => setRTotalBeds(e.target.value)}
                  required
                />
              </FormField>
            ) : (
              <FormField label="Status">
                <Select
                  value={rStatus}
                  onChange={(e) => setRStatus(e.target.value as RoomStatus)}
                >
                  <option value="Available">Available</option>
                  <option value="Full">Full</option>
                  <option value="Maintenance">Maintenance</option>
                </Select>
              </FormField>
            )}
          </div>

          <FormField label="Monthly Rent per Bed (₹)" required>
            <Input
              type="number"
              min={1}
              value={rRent}
              onChange={(e) => setRRent(e.target.value)}
              required
            />
          </FormField>

          <FormField label="Facilities">
            <div className="flex flex-wrap gap-1.5 pt-1">
              {FACILITY_OPTIONS.map((fac) => {
                const selected = rFacilities.includes(fac);
                return (
                  <button
                    key={fac}
                    type="button"
                    onClick={() =>
                      setRFacilities((prev) =>
                        selected ? prev.filter((f) => f !== fac) : [...prev, fac]
                      )
                    }
                    className={`rounded-full px-2.5 py-1 text-xs font-medium border cursor-pointer ${
                      selected
                        ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {fac}
                  </button>
                );
              })}
            </div>
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRoomModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingRoom ? "Save Room" : "Create Room"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add / Edit Bed Modal */}
      <Modal
        open={bedModalOpen}
        onClose={() => setBedModalOpen(false)}
        title={
          editingBed
            ? `Edit ${editingBed.label} (Room ${bedTargetRoom?.roomNumber ?? ""})`
            : `Add Bed to Room ${bedTargetRoom?.roomNumber ?? ""}`
        }
        maxWidth="sm"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!bedTargetRoom) return;
            const ok = editingBed
              ? updateBed(editingBed.id, {
                  label: bLabel,
                  bedCode: bCode,
                  rent: Number(bRent),
                  status: bStatus,
                })
              : addBed({
                  roomId: bedTargetRoom.id,
                  label: bLabel,
                  bedCode: bCode,
                  rent: Number(bRent),
                  status: bStatus,
                });
            if (ok) setBedModalOpen(false);
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Bed Label" required>
              <Input
                value={bLabel}
                onChange={(e) => setBLabel(e.target.value)}
                placeholder="Bed C"
                required
              />
            </FormField>
            <FormField label="Unique Bed Code">
              <Input
                value={bCode}
                onChange={(e) => setBCode(e.target.value)}
                placeholder="201-C"
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Monthly Rent (₹)" required>
              <Input
                type="number"
                min={1}
                value={bRent}
                onChange={(e) => setBRent(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Bed Status">
              <Select
                value={bStatus}
                onChange={(e) => setBStatus(e.target.value as BedStatus)}
              >
                <option value="Vacant">Vacant</option>
                <option value="Reserved">Reserved</option>
                <option value="Maintenance">Maintenance</option>
                {editingBed?.status === "Occupied" && (
                  <option value="Occupied">Occupied</option>
                )}
              </Select>
            </FormField>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setBedModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">{editingBed ? "Save Bed" : "Add Bed"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteRoomTarget)}
        onClose={() => setDeleteRoomTarget(null)}
        onConfirm={() => {
          if (deleteRoomTarget) deleteRoom(deleteRoomTarget.id);
        }}
        title="Delete Room"
        description={`Delete Room ${deleteRoomTarget?.roomNumber ?? ""}? Rooms with occupied or reserved beds cannot be deleted.`}
        confirmLabel="Delete Room"
      />

      <ConfirmDialog
        open={Boolean(deleteBedTarget)}
        onClose={() => setDeleteBedTarget(null)}
        onConfirm={() => {
          if (deleteBedTarget) deleteBed(deleteBedTarget.id);
        }}
        title="Delete Bed"
        description={`Delete ${deleteBedTarget?.label ?? ""}? Occupied beds cannot be deleted.`}
        confirmLabel="Delete Bed"
      />
    </div>
  );
}
