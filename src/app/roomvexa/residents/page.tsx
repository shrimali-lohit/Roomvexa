"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, User } from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import type { MockResident } from "@/lib/roomvexa-mock";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvDrawer,
  RvInput,
  RvTabs,
} from "@/components/roomvexa/ui";

export default function RoomvexaResidentsPage() {
  const {
    market,
    selectedPropertyId,
    properties,
    residents,
    payments,
    formatMoney,
    collectMockRent,
  } = useRoomvexa();
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<"All" | "Active" | "Pending" | "Overdue">("All");
  const [selectedResident, setSelectedResident] = useState<MockResident | null>(null);

  const scoped = residents.filter((r) => {
    const matchesProp =
      selectedPropertyId === "all" || r.propertyId === selectedPropertyId;
    const matchesSearch =
      !search.trim() ||
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.roomNumber.includes(search);
    const matchesStatus = statusTab === "All" || r.status === statusTab;
    return matchesProp && matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          {market.terminology.residentPlural}
        </h1>
        <p className="text-xs text-slate-500">
          {scoped.length} {market.terminology.residentPlural.toLowerCase()} in current view
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <RvInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or room..."
            className="pl-9"
          />
        </div>
        <RvTabs
          tabs={[
            { id: "All", label: "All" },
            { id: "Active", label: "Active" },
            { id: "Pending", label: "Pending" },
            { id: "Overdue", label: "Overdue" },
          ]}
          active={statusTab}
          onChange={setStatusTab}
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {scoped.map((res) => {
          const propName =
            properties.find((p) => p.id === res.propertyId)?.name ?? "Property";
          const balance = Math.max(0, res.rentAmount - res.paidAmount);
          return (
            <RvCard key={res.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {res.name}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">{propName}</p>
                  </div>
                </div>
                <RvBadge
                  tone={
                    res.status === "Active"
                      ? "success"
                      : res.status === "Overdue"
                      ? "danger"
                      : "warning"
                  }
                >
                  {res.status}
                </RvBadge>
              </div>

              <div className="grid grid-cols-3 gap-1.5 sm:gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-500">Space</p>
                  <p className="font-semibold text-slate-900 truncate">
                    Rm {res.roomNumber} • {res.bedLabel}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-500">Rent</p>
                  <p className="font-semibold text-slate-900 truncate">
                    {formatMoney(res.rentAmount)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-500">Due</p>
                  <p className="font-semibold text-rose-700 truncate">
                    {formatMoney(balance)}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <Link
                  href={`/roomvexa/owner/residents/${res.id}`}
                  className="inline-flex flex-1 min-h-[38px] sm:min-h-0 sm:h-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Profile
                </Link>
                {balance > 0 && (
                  <RvButton
                    size="sm"
                    className="flex-1"
                    onClick={() => collectMockRent(res.id)}
                  >
                    Collect
                  </RvButton>
                )}
              </div>
            </RvCard>
          );
        })}
      </div>

      <RvDrawer
        open={selectedResident !== null}
        onClose={() => setSelectedResident(null)}
        title={selectedResident?.name ?? "Resident Profile"}
      >
        {selectedResident && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-slate-50 p-3 space-y-1.5">
              <p>
                <span className="text-slate-500">Email:</span>{" "}
                <strong>{selectedResident.email}</strong>
              </p>
              <p>
                <span className="text-slate-500">Phone:</span>{" "}
                <strong>
                  {market.callingCode} {selectedResident.phone}
                </strong>
              </p>
              <p>
                <span className="text-slate-500">Placement:</span>{" "}
                <strong>
                  Room {selectedResident.roomNumber} ({selectedResident.bedLabel})
                </strong>
              </p>
              <p>
                <span className="text-slate-500">Contract:</span>{" "}
                <strong>
                  {selectedResident.moveInDate} → {selectedResident.contractEnd}
                </strong>
              </p>
              <p>
                <span className="text-slate-500">Deposit Held:</span>{" "}
                <strong>{formatMoney(selectedResident.depositAmount)}</strong>
              </p>
            </div>

            <div>
              <p className="font-semibold text-slate-900 mb-2">Payment History</p>
              <div className="space-y-2">
                {payments
                  .filter((p) => p.residentId === selectedResident.id)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 p-2.5"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{p.receiptNo}</p>
                        <p className="text-slate-500">
                          {p.date} • {p.method}
                        </p>
                      </div>
                      <span className="font-bold text-emerald-700">
                        {formatMoney(p.amount)}
                      </span>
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
