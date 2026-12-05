"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import type { MockRoom } from "@/lib/roomvexa-mock";
import {
  RvBadge,
  RvButton,
  RvDrawer,
  RvInput,
  RvModal,
  RvSelect,
} from "@/components/roomvexa/ui";
import { cn } from "@/lib/utils";

export default function RoomvexaRoomsPage() {
  const {
    market,
    selectedPropertyId,
    setSelectedPropertyId,
    properties,
    rooms,
    formatMoney,
    addMockRoom,
  } = useRoomvexa();

  const [viewMode, setViewMode] = useState<"rooms" | "beds">("rooms");
  const [selectedRoom, setSelectedRoom] = useState<MockRoom | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [rPropId, setRPropId] = useState(properties[0]?.id ?? "rv-p1");
  const [rNum, setRNum] = useState("");
  const [rType, setRType] = useState<MockRoom["roomType"]>("Twin Share");
  const [rCap, setRCap] = useState("2");

  const activePropertyId =
    selectedPropertyId === "all" ||
    properties.some((p) => p.id === selectedPropertyId)
      ? selectedPropertyId
      : (properties[0]?.id ?? "all");

  const scopedRooms =
    activePropertyId === "all"
      ? rooms
      : rooms.filter((r) => r.propertyId === activePropertyId);

  const allBeds = scopedRooms.flatMap((rm) =>
    rm.beds.map((b) => ({
      ...b,
      roomNumber: rm.number,
      propertyName:
        properties.find((p) => p.id === rm.propertyId)?.name ?? "Property",
    }))
  );

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Header: Back Arrow + Heading + Add Room */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href="/roomvexa/owner/properties"
            aria-label="Back to properties"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
            Rooms &amp; Beds
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            if (activePropertyId !== "all") {
              setRPropId(activePropertyId);
            }
            setAddOpen(true);
          }}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1E40AF] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Room</span>
        </button>
      </div>

      {/* Property Selector Dropdown */}
      <div className="relative">
        <label htmlFor="rooms-property-select" className="sr-only">
          Select property
        </label>
        <select
          id="rooms-property-select"
          value={activePropertyId}
          onChange={(e) => setSelectedPropertyId(e.target.value)}
          className="h-11 w-full appearance-none rounded-xl border border-[#E2E8F0] bg-white pl-3.5 pr-9 text-sm font-medium text-slate-900 shadow-2xs focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
        >
          <option value="all">All Properties ({properties.length})</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      </div>

      {/* Segmented Rooms / Beds Toggle */}
      <div
        className="grid grid-cols-2 rounded-full border border-slate-200 bg-slate-100/80 p-1"
        role="tablist"
        aria-label="Rooms and beds view"
      >
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === "rooms"}
          onClick={() => setViewMode("rooms")}
          className={cn(
            "min-h-[38px] rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer",
            viewMode === "rooms"
              ? "bg-[#1D4ED8] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          )}
        >
          Rooms ({scopedRooms.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === "beds"}
          onClick={() => setViewMode("beds")}
          className={cn(
            "min-h-[38px] rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer",
            viewMode === "beds"
              ? "bg-[#1D4ED8] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          )}
        >
          Beds ({allBeds.length})
        </button>
      </div>

      {/* Tab Content */}
      {viewMode === "rooms" ? (
        scopedRooms.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-10 text-center shadow-2xs space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
              <BedDouble className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-900">
                No rooms in this property yet
              </p>
              <p className="text-xs text-slate-500">
                Add a room to start tracking beds and occupancy.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Room
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {scopedRooms.map((rm) => {
              const totalBeds = rm.beds.length;
              const occupiedBeds = rm.beds.filter(
                (b) => b.status === "Occupied"
              ).length;
              const occupancyPct =
                totalBeds > 0
                  ? Math.round((occupiedBeds / totalBeds) * 100)
                  : 0;
              const isFull = totalBeds > 0 && occupancyPct === 100;

              return (
                <button
                  key={rm.id}
                  type="button"
                  onClick={() => setSelectedRoom(rm)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 text-left shadow-2xs transition-all hover:border-[#BFDBFE] hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-700 border border-slate-200/80">
                      <BedDouble className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        Room {rm.number}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 truncate">
                        {totalBeds} {totalBeds === 1 ? "bed" : "beds"} &middot;{" "}
                        {occupiedBeds} occupied
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold",
                        isFull
                          ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      )}
                    >
                      {occupancyPct}%
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </div>
                </button>
              );
            })}
          </div>
        )
      ) : allBeds.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-10 text-center shadow-2xs space-y-2">
          <p className="text-sm font-bold text-slate-900">
            No beds available for this property
          </p>
          <p className="text-xs text-slate-500">
            Add rooms to generate beds for resident allocation.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {allBeds.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-2xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900 truncate">
                  {b.label} &middot; Room {b.roomNumber}
                </span>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                    b.status === "Occupied"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : b.status === "Reserved"
                        ? "border-amber-200 bg-amber-50 text-amber-800"
                        : "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]"
                  )}
                >
                  {b.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">{b.propertyName}</p>
              <div className="flex items-center justify-between text-xs pt-0.5">
                <span className="font-medium text-slate-700 truncate">
                  {b.status === "Occupied" && b.residentName
                    ? b.residentName
                    : b.status === "Occupied"
                      ? "Occupied"
                      : "Available"}
                </span>
                <span className="font-semibold text-[#1D4ED8] shrink-0">
                  {formatMoney(b.monthlyRate)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Room Modal */}
      <RvModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={`Add ${market.terminology.unitSingular}`}
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!rNum.trim()) return;
            addMockRoom({
              propertyId: rPropId,
              number: rNum.trim(),
              roomType: rType,
              capacity: Number(rCap) || 2,
            });
            setRNum("");
            setAddOpen(false);
          }}
        >
          <RvSelect value={rPropId} onChange={(e) => setRPropId(e.target.value)}>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </RvSelect>
          <RvInput
            placeholder="Room Number (e.g. 205)"
            value={rNum}
            onChange={(e) => setRNum(e.target.value)}
            required
          />
          <RvSelect
            value={rType}
            onChange={(e) => setRType(e.target.value as MockRoom["roomType"])}
          >
            <option value="Single Studio">Single Studio</option>
            <option value="Twin Share">Twin Share</option>
            <option value="Triple Share">Triple Share</option>
          </RvSelect>
          <RvInput
            type="number"
            min={1}
            max={6}
            value={rCap}
            onChange={(e) => setRCap(e.target.value)}
            placeholder="Capacity"
          />
          <div className="flex justify-end gap-2 pt-2">
            <RvButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAddOpen(false)}
            >
              Cancel
            </RvButton>
            <RvButton
              type="submit"
              size="sm"
              className="bg-[#1D4ED8] hover:bg-[#1E40AF]"
            >
              Save Room
            </RvButton>
          </div>
        </form>
      </RvModal>

      {/* Room Detail Drawer */}
      <RvDrawer
        open={selectedRoom !== null}
        onClose={() => setSelectedRoom(null)}
        title={`Room ${selectedRoom?.number ?? ""}`}
      >
        {selectedRoom && (
          <div className="space-y-3 text-xs">
            <p className="text-slate-600">
              Type: <strong>{selectedRoom.roomType}</strong> &middot; Capacity:{" "}
              <strong>{selectedRoom.capacity}</strong>
            </p>
            <div className="space-y-2">
              {selectedRoom.beds.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-slate-200 p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">
                      {b.label}
                    </span>
                    <RvBadge
                      tone={b.status === "Occupied" ? "success" : "blue"}
                    >
                      {b.status}
                    </RvBadge>
                  </div>
                  <p className="mt-1 text-slate-500">
                    Resident: {b.residentName ?? "Unassigned"} &middot; Rate:{" "}
                    {formatMoney(b.monthlyRate)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </RvDrawer>
    </div>
  );
}
