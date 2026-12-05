"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Info,
  MapPin,
  Plus,
  User,
  UserCog,
  Wrench,
} from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import type { MockTicket } from "@/lib/roomvexa-mock";
import { cn } from "@/lib/utils";
import {
  RvBadge,
  RvButton,
  RvDrawer,
  RvEmptyState,
  RvInput,
  RvModal,
  RvSelect,
} from "@/components/roomvexa/ui";

type StatusFilter = "All" | "Open" | "In Progress";

function priorityClasses(priority: MockTicket["priority"]): string {
  if (priority === "High") {
    return "bg-rose-100 text-rose-700 border border-rose-200/80";
  }
  if (priority === "Medium") {
    return "bg-amber-100 text-amber-800 border border-amber-200/80";
  }
  return "bg-emerald-100 text-emerald-700 border border-emerald-200/80";
}

function statusClasses(status: MockTicket["status"]): string {
  if (status === "In Progress") {
    return "bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]";
  }
  if (status === "Resolved") {
    return "bg-emerald-50 text-emerald-700 border border-emerald-200";
  }
  return "bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]";
}

export default function RoomvexaMaintenancePage() {
  const {
    selectedPropertyId,
    properties,
    tickets,
    updateTicketStatus,
    addMockTicket,
  } = useRoomvexa();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [uiError, setUiError] = useState<string | null>(null);

  const [tKind, setTKind] = useState<MockTicket["kind"]>("Maintenance");
  const [tTitle, setTTitle] = useState("");
  const [tProp, setTProp] = useState(properties[0]?.id ?? "rv-p1");
  const [tRoom, setTRoom] = useState("101");
  const [tPriority, setTPriority] = useState<MockTicket["priority"]>("Medium");

  const isDataReady = Array.isArray(tickets) && Array.isArray(properties);

  const scopedTickets = useMemo(() => {
    if (!isDataReady) return [];
    return selectedPropertyId === "all"
      ? tickets
      : tickets.filter((t) => t.propertyId === selectedPropertyId);
  }, [isDataReady, tickets, selectedPropertyId]);

  const counts = useMemo(
    () => ({
      All: scopedTickets.length,
      Open: scopedTickets.filter((t) => t.status === "Open").length,
      "In Progress": scopedTickets.filter((t) => t.status === "In Progress")
        .length,
    }),
    [scopedTickets]
  );

  const filteredTickets = useMemo(() => {
    if (statusFilter === "All") return scopedTickets;
    return scopedTickets.filter((t) => t.status === statusFilter);
  }, [scopedTickets, statusFilter]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) ?? null,
    [tickets, selectedTicketId]
  );

  if (!isDataReady || uiError) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900">
              Unable to load maintenance issues
            </h2>
            <p className="text-xs text-slate-600">
              {uiError ?? "Maintenance records are currently unavailable."}
            </p>
            <RvButton size="sm" onClick={() => setUiError(null)}>
              Try Again
            </RvButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5 space-y-3.5">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Maintenance
            </h1>
            <RvBadge tone="neutral">Demo Data</RvBadge>
          </div>
          <button
            type="button"
            aria-label="Add Maintenance Request"
            onClick={() => {
              setTProp(
                selectedPropertyId !== "all"
                  ? selectedPropertyId
                  : properties[0]?.id ?? "rv-p1"
              );
              setNewOpen(true);
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-white shadow-2xs transition-colors hover:bg-[#1E40AF] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Status Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter maintenance issues by status"
          className="flex flex-wrap items-center gap-2"
        >
          {(["All", "Open", "In Progress"] as StatusFilter[]).map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap",
                  active
                    ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                {tab} ({counts[tab]})
              </button>
            );
          })}
        </div>

        {/* Issue Cards */}
        {scopedTickets.length === 0 ? (
          <RvEmptyState
            icon={Wrench}
            title="No maintenance issues"
            description="No maintenance or complaint tickets exist for this property scope."
            action={
              <RvButton
                size="sm"
                onClick={() => setNewOpen(true)}
                className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Maintenance Request
              </RvButton>
            }
          />
        ) : filteredTickets.length === 0 ? (
          <RvEmptyState
            icon={Wrench}
            title={`No ${statusFilter} issues`}
            description={`There are currently no issues marked "${statusFilter}".`}
            action={
              <RvButton
                size="sm"
                variant="outline"
                onClick={() => setStatusFilter("All")}
              >
                Show All ({counts.All})
              </RvButton>
            }
          />
        ) : (
          <div className="space-y-2.5">
            {filteredTickets.map((ticket) => (
              <button
                key={ticket.id}
                type="button"
                onClick={() => setSelectedTicketId(ticket.id)}
                className="w-full rounded-2xl border border-slate-200/90 bg-white p-3.5 text-left shadow-2xs transition-colors hover:border-[#BFDBFE] hover:bg-[#EFF6FF] cursor-pointer space-y-2"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h2 className="text-sm font-bold text-slate-900 leading-snug">
                      {ticket.title}
                    </h2>
                    <p className="truncate text-xs text-slate-600">
                      Room {ticket.roomNumber}
                      {ticket.residentName ? ` \u00b7 ${ticket.residentName}` : ""}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      priorityClasses(ticket.priority)
                    )}
                  >
                    {ticket.priority}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-semibold",
                      statusClasses(ticket.status)
                    )}
                  >
                    {ticket.status}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {ticket.code}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Issue Details Drawer */}
      <RvDrawer
        open={selectedTicket !== null}
        onClose={() => setSelectedTicketId(null)}
        title={
          selectedTicket
            ? `${selectedTicket.code} \u2014 ${selectedTicket.title}`
            : ""
        }
      >
        {selectedTicket && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                  priorityClasses(selectedTicket.priority)
                )}
              >
                Priority: {selectedTicket.priority}
              </span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                  statusClasses(selectedTicket.status)
                )}
              >
                {selectedTicket.status}
              </span>
            </div>

            <p className="leading-relaxed text-slate-700">
              {selectedTicket.description}
            </p>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <div className="flex items-center gap-2 text-slate-700">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>
                  {properties.find((p) => p.id === selectedTicket.propertyId)
                    ?.name ?? "Property"}{" "}
                  &middot; Room {selectedTicket.roomNumber}
                </span>
              </div>
              {selectedTicket.residentName && (
                <div className="flex items-center gap-2 text-slate-700">
                  <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>Resident: {selectedTicket.residentName}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-slate-700">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>Reported: {selectedTicket.createdAt}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <UserCog className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>Assigned: {selectedTicket.assignedStaff}</span>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-[#1E293B]">
              <Info className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-0.5" />
              <p>
                Demo mode: status changes update local preview state only. Live
                Supabase persistence is not connected yet.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-slate-900">
                Update Status (Demo)
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    "Open",
                    "In Progress",
                    "Resolved",
                  ] as MockTicket["status"][]
                ).map((st) => (
                  <RvButton
                    key={st}
                    size="sm"
                    variant={
                      selectedTicket.status === st ? "primary" : "outline"
                    }
                    className={
                      selectedTicket.status === st
                        ? "bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
                        : ""
                    }
                    onClick={() => updateTicketStatus(selectedTicket.id, st)}
                  >
                    {st}
                  </RvButton>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <p className="font-semibold text-slate-700">
                Technician Assignment &amp; Notes
              </p>
              <p className="text-[11px] text-slate-500">
                Reassigning technicians/vendors and saving internal notes
                require a connected backend service (unavailable in demo mode).
              </p>
              <div className="flex flex-wrap gap-2">
                <RvButton size="sm" variant="outline" disabled>
                  Assign Technician (Unavailable)
                </RvButton>
                <RvButton size="sm" variant="outline" disabled>
                  Add Note (Unavailable)
                </RvButton>
              </div>
            </div>
          </div>
        )}
      </RvDrawer>

      {/* Add Maintenance Request Modal */}
      <RvModal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Add Maintenance Request (Demo)"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!tTitle.trim()) return;
            addMockTicket({
              kind: tKind,
              title: tTitle.trim(),
              propertyId: tProp,
              roomNumber: tRoom.trim() || "101",
              priority: tPriority,
            });
            setTTitle("");
            setNewOpen(false);
          }}
        >
          <p className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-xs text-[#1E293B]">
            Demo mode: creates a preview ticket in local state without writing to
            Supabase.
          </p>
          <RvSelect
            aria-label="Issue category"
            value={tKind}
            onChange={(e) => setTKind(e.target.value as MockTicket["kind"])}
          >
            <option value="Maintenance">Maintenance</option>
            <option value="Complaint">Complaint</option>
          </RvSelect>
          <RvInput
            aria-label="Issue title"
            placeholder="Issue title"
            value={tTitle}
            onChange={(e) => setTTitle(e.target.value)}
            required
          />
          <RvSelect
            aria-label="Select property"
            value={tProp}
            onChange={(e) => setTProp(e.target.value)}
          >
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </RvSelect>
          <div className="grid grid-cols-2 gap-2">
            <RvInput
              aria-label="Room number"
              placeholder="Room #"
              value={tRoom}
              onChange={(e) => setTRoom(e.target.value)}
            />
            <RvSelect
              aria-label="Priority"
              value={tPriority}
              onChange={(e) =>
                setTPriority(e.target.value as MockTicket["priority"])
              }
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </RvSelect>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <RvButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setNewOpen(false)}
            >
              Cancel
            </RvButton>
            <RvButton
              type="submit"
              size="sm"
              className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
            >
              Create Request
            </RvButton>
          </div>
        </form>
      </RvModal>
    </div>
  );
}
