"use client";

import React, { useState } from "react";
import { Building2, ChevronRight, Plus } from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import type { MockProperty } from "@/lib/roomvexa-mock";
import {
  RvButton,
  RvDrawer,
  RvInput,
  RvModal,
  RvSelect,
} from "@/components/roomvexa/ui";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "inactive";

export default function RoomvexaPropertiesPage() {
  const { market, properties, rooms, addMockProperty } = useRoomvexa();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [selectedProp, setSelectedProp] = useState<MockProperty | null>(null);

  const [pName, setPName] = useState("");
  const [pCity, setPCity] = useState("");
  const [pType, setPType] = useState(market.businessTypes[0]);
  const [pRooms, setPRooms] = useState("8");

  const inactiveCount = properties.filter(
    (p) => p.status !== "Active"
  ).length;

  const filtered = properties.filter((p) => {
    if (statusFilter === "inactive") {
      return p.status !== "Active";
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      {/* Header: Properties + Blue Circular + Button */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          Properties
        </h1>
        <button
          type="button"
          aria-label="Add property"
          onClick={() => setAddOpen(true)}
          className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-white shadow-xs transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 cursor-pointer"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      {/* Filter Buttons: All / Inactive */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Filter properties by status"
      >
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === "all"}
          onClick={() => setStatusFilter("all")}
          className={cn(
            "min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
            statusFilter === "all"
              ? "bg-[#1D4ED8] text-white shadow-2xs"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          )}
        >
          All ({properties.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === "inactive"}
          onClick={() => setStatusFilter("inactive")}
          className={cn(
            "min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
            statusFilter === "inactive"
              ? "bg-[#1D4ED8] text-white shadow-2xs"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          )}
        >
          Inactive ({inactiveCount})
        </button>
      </div>

      {/* Property Cards or Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-10 text-center shadow-2xs space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900">
              {statusFilter === "inactive"
                ? "No inactive properties"
                : "No properties yet"}
            </p>
            <p className="text-xs text-slate-500">
              {statusFilter === "inactive"
                ? "All of your properties are currently active."
                : "Add your first property to start managing rooms, beds, and residents."}
            </p>
          </div>
          {statusFilter === "all" ? (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Property
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Show All Properties
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {filtered.map((prop) => {
            const occupancyPct =
              prop.totalBeds > 0
                ? Math.round((prop.occupiedBeds / prop.totalBeds) * 100)
                : 0;

            return (
              <button
                key={prop.id}
                type="button"
                onClick={() => setSelectedProp(prop)}
                className="w-full text-left rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:p-4 shadow-2xs transition-all hover:border-[#BFDBFE] hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  {/* Left Thumbnail Placeholder */}
                  <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]">
                    <Building2 className="h-6 w-6" />
                  </div>

                  {/* Property Name & Location */}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {prop.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">
                      {prop.address ? `${prop.address}, ${prop.city}` : prop.city}
                    </p>
                  </div>

                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                </div>

                {/* Bottom Occupancy Row */}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <span className="text-xs font-medium text-slate-700">
                    {prop.occupiedBeds} / {prop.totalBeds} occupied
                  </span>
                  <span className="inline-flex shrink-0 items-center rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-bold text-[#1D4ED8]">
                    {occupancyPct}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Add Property Modal */}
      <RvModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={`Add ${market.terminology.propertySingular}`}
        description="Create a new property in your workspace"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!pName.trim()) return;
            addMockProperty({
              name: pName.trim(),
              city: pCity.trim() || "Bengaluru",
              propertyType: pType,
              totalRooms: Number(pRooms) || 6,
            });
            setPName("");
            setPCity("");
            setAddOpen(false);
          }}
        >
          <RvInput
            placeholder="Property Name"
            value={pName}
            onChange={(e) => setPName(e.target.value)}
            required
          />
          <RvInput
            placeholder="City"
            value={pCity}
            onChange={(e) => setPCity(e.target.value)}
          />
          <RvSelect value={pType} onChange={(e) => setPType(e.target.value)}>
            {market.businessTypes.map((bt) => (
              <option key={bt} value={bt}>
                {bt}
              </option>
            ))}
          </RvSelect>
          <RvInput
            type="number"
            min={1}
            value={pRooms}
            onChange={(e) => setPRooms(e.target.value)}
            placeholder="Total Rooms"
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
              Save Property
            </RvButton>
          </div>
        </form>
      </RvModal>

      {/* Property Details Drawer */}
      <RvDrawer
        open={selectedProp !== null}
        onClose={() => setSelectedProp(null)}
        title={selectedProp?.name ?? "Property Details"}
      >
        {selectedProp && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-slate-50 p-3 space-y-1">
              <p className="font-semibold text-slate-900">
                {selectedProp.propertyType} • {selectedProp.status}
              </p>
              <p className="text-slate-600">
                {selectedProp.address}, {selectedProp.city} (
                {selectedProp.postalCode})
              </p>
              <p className="text-slate-500">
                Occupancy: {selectedProp.occupiedBeds} / {selectedProp.totalBeds}{" "}
                beds (
                {selectedProp.totalBeds > 0
                  ? Math.round(
                      (selectedProp.occupiedBeds / selectedProp.totalBeds) * 100
                    )
                  : 0}
                %)
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-900 mb-2">
                Rooms (
                {rooms.filter((r) => r.propertyId === selectedProp.id).length})
              </p>
              <div className="space-y-2">
                {rooms
                  .filter((r) => r.propertyId === selectedProp.id)
                  .map((rm) => (
                    <div
                      key={rm.id}
                      className="rounded-xl border border-slate-200 p-3"
                    >
                      <p className="font-semibold text-slate-900">
                        Room {rm.number} • {rm.roomType}
                      </p>
                      <p className="text-slate-500">
                        {rm.beds.filter((b) => b.status === "Vacant").length}{" "}
                        vacant of {rm.capacity}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </RvDrawer>
    </div>
  );
}
