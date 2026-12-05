"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BedDouble,
  Building2,
  IndianRupee,
  MessageSquareWarning,
  Plus,
  UserPlus,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { OCCUPANCY_TREND_DATA } from "@/lib/roomvexa-mock";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvCardHeader,
  RvInput,
  RvModal,
  RvSelect,
} from "@/components/roomvexa/ui";

export default function RoomvexaDashboardPage() {
  const {
    market,
    selectedPropertyId,
    dateRange,
    properties,
    rooms,
    residents,
    payments,
    tickets,
    notifications,
    formatMoney,
    addMockResident,
    collectMockRent,
    addMockRoom,
    addMockTicket,
  } = useRoomvexa();

  const [quickModal, setQuickModal] = useState<
    null | "resident" | "collect" | "room" | "complaint" | "maintenance"
  >(null);

  // Quick modal form state
  const [qName, setQName] = useState("");
  const [qPhone, setQPhone] = useState("");
  const [qPropId, setQPropId] = useState(properties[0]?.id ?? "rv-p1");
  const [qRoomNo, setQRoomNo] = useState("103");
  const [qCollectId, setQCollectId] = useState(
    residents.find((r) => r.paidAmount < r.rentAmount)?.id ?? residents[0]?.id ?? ""
  );
  const [qTitle, setQTitle] = useState("");

  const scopedProps =
    selectedPropertyId === "all"
      ? properties
      : properties.filter((p) => p.id === selectedPropertyId);
  const scopedResidents =
    selectedPropertyId === "all"
      ? residents
      : residents.filter((r) => r.propertyId === selectedPropertyId);
  const scopedTickets =
    selectedPropertyId === "all"
      ? tickets
      : tickets.filter((t) => t.propertyId === selectedPropertyId);

  const totalBeds = scopedProps.reduce((s, p) => s + p.totalBeds, 0);
  const occupiedBeds = scopedProps.reduce((s, p) => s + p.occupiedBeds, 0);
  const vacantBeds = Math.max(0, totalBeds - occupiedBeds);
  const occupancyPct = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  const collectedMult = scopedResidents.reduce((s, r) => s + r.paidAmount, 0);
  const pendingMult = scopedResidents.reduce(
    (s, r) => s + Math.max(0, r.rentAmount - r.paidAmount),
    0
  );
  const openTickets = scopedTickets.filter((t) => t.status !== "Resolved").length;

  const pendingResidents = scopedResidents.filter(
    (r) => r.paidAmount < r.rentAmount
  );
  const vacantRooms = rooms.filter((rm) =>
    rm.beds.some((b) => b.status === "Vacant")
  );

  const revenueSeries = OCCUPANCY_TREND_DATA.map((d) => ({
    month: d.month,
    collected: Math.round((d.collectedPct / 100) * 60000),
    pending: Math.round(((100 - d.collectedPct) / 100) * 60000),
  }));

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Owner Operations Dashboard
            </h1>
            <RvBadge tone="blue">{market.countryName}</RvBadge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {dateRange} • {market.terminology.propertyPlural} overview in{" "}
            {market.currencyCode}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/onboarding">
            <RvButton size="sm" variant="outline">
              Launch Onboarding
            </RvButton>
          </Link>
          <Link href="/roomvexa/pricing">
            <RvButton size="sm" variant="primary">
              Plans &amp; Billing
            </RvButton>
          </Link>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <RvCard className="p-4 bg-gradient-to-br from-[#1D4ED8] to-[#1E293B] text-white border-[#1D4ED8]">
          <div className="flex items-center justify-between text-xs text-[#EFF6FF]">
            <span>Occupancy</span>
            <BedDouble className="h-4 w-4 text-[#BFDBFE]" />
          </div>
          <p className="mt-2 text-2xl font-bold">{occupancyPct}%</p>
          <p className="mt-0.5 text-[11px] text-[#BFDBFE]">
            {occupiedBeds}/{totalBeds} occupied • {vacantBeds} vacant
          </p>
        </RvCard>

        <RvCard className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Rent Collected</span>
            <Wallet className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900 truncate">
            {formatMoney(collectedMult)}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-700">
            {payments.length} receipts recorded
          </p>
        </RvCard>

        <RvCard className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Pending Rent</span>
            <IndianRupee className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900 truncate">
            {formatMoney(pendingMult)}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-700">
            {pendingResidents.length} {market.terminology.residentPlural.toLowerCase()} due
          </p>
        </RvCard>

        <RvCard className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Open Tickets</span>
            <Wrench className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{openTickets}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Maintenance &amp; complaints
          </p>
        </RvCard>

        <RvCard className="p-4 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{market.terminology.propertyPlural}</span>
            <Building2 className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {scopedProps.length}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {vacantBeds} vacant {market.terminology.spaceSingular.toLowerCase()}s
          </p>
        </RvCard>
      </div>

      {/* Quick Actions */}
      <RvCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Quick Actions
          </span>
          <div className="flex flex-wrap gap-2">
            <RvButton size="sm" onClick={() => setQuickModal("resident")}>
              <UserPlus className="h-3.5 w-3.5" />
              Add Resident
            </RvButton>
            <RvButton
              size="sm"
              variant="secondary"
              onClick={() => setQuickModal("collect")}
            >
              <Wallet className="h-3.5 w-3.5" />
              Collect Rent
            </RvButton>
            <RvButton
              size="sm"
              variant="outline"
              onClick={() => setQuickModal("room")}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Room
            </RvButton>
            <RvButton
              size="sm"
              variant="outline"
              onClick={() => setQuickModal("complaint")}
            >
              <MessageSquareWarning className="h-3.5 w-3.5" />
              Complaint
            </RvButton>
            <RvButton
              size="sm"
              variant="outline"
              onClick={() => setQuickModal("maintenance")}
            >
              <Wrench className="h-3.5 w-3.5" />
              Maintenance
            </RvButton>
          </div>
        </div>
      </RvCard>

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-2">
        <RvCard>
          <RvCardHeader
            title="Occupancy Trend"
            description="6-month portfolio occupancy percentage"
          />
          <div className="p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={OCCUPANCY_TREND_DATA}>
                <defs>
                  <linearGradient id="rvOccGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1D4ED8" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#1D4ED8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 12, fill: "#64748b" }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="occupancy"
                  stroke="#1D4ED8"
                  strokeWidth={2}
                  fill="url(#rvOccGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </RvCard>

        <RvCard>
          <RvCardHeader
            title="Rent Collection Summary"
            description={`Collected vs pending index (${market.currencyCode})`}
          />
          <div className="p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 12, fill: "#64748b" }} />
                <Tooltip />
                <Bar dataKey="collected" fill="#059669" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pending" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </RvCard>
      </div>

      {/* Property Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            {market.terminology.propertyPlural} Overview
          </h2>
          <Link
            href="/roomvexa/properties"
            className="text-xs font-medium text-[#1D4ED8] hover:underline"
          >
            View all properties
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {scopedProps.map((prop) => {
            const pct = Math.round((prop.occupiedBeds / prop.totalBeds) * 100);
            return (
              <RvCard key={prop.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {prop.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {prop.city} • {prop.propertyType}
                    </p>
                  </div>
                  <RvBadge tone={prop.status === "Active" ? "success" : "warning"}>
                    {prop.status}
                  </RvBadge>
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center text-xs">
                  <div>
                    <p className="text-[10px] text-slate-500">Rooms</p>
                    <p className="font-bold text-slate-900">{prop.totalRooms}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Occupied</p>
                    <p className="font-bold text-slate-900">
                      {prop.occupiedBeds}/{prop.totalBeds}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Rate</p>
                    <p className="font-bold text-emerald-600">{pct}%</p>
                  </div>
                </div>
              </RvCard>
            );
          })}
        </div>
      </div>

      {/* Alerts & Recent Activity */}
      <div className="grid gap-4 lg:grid-cols-3">
        <RvCard>
          <RvCardHeader
            title="Pending Rent Alerts"
            action={<RvBadge tone="warning">{pendingResidents.length}</RvBadge>}
          />
          <div className="divide-y divide-slate-100">
            {pendingResidents.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">{r.name}</p>
                  <p className="text-slate-500">
                    Room {r.roomNumber} • {r.status}
                  </p>
                </div>
                <RvButton
                  size="sm"
                  variant="outline"
                  onClick={() => collectMockRent(r.id)}
                >
                  Collect {formatMoney(r.rentAmount - r.paidAmount)}
                </RvButton>
              </div>
            ))}
          </div>
        </RvCard>

        <RvCard>
          <RvCardHeader
            title="Vacant Bed Alerts"
            action={<RvBadge tone="blue">{vacantRooms.length} rooms</RvBadge>}
          />
          <div className="divide-y divide-slate-100">
            {vacantRooms.map((rm) => (
              <div
                key={rm.id}
                className="flex items-center justify-between px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    Room {rm.number} ({rm.roomType})
                  </p>
                  <p className="text-slate-500">{rm.floor}</p>
                </div>
                <RvBadge tone="blue">
                  {rm.beds.filter((b) => b.status === "Vacant").length} vacant
                </RvBadge>
              </div>
            ))}
          </div>
        </RvCard>

        <RvCard>
          <RvCardHeader
            title="Recent Activity"
            action={<Users className="h-4 w-4 text-slate-400" />}
          />
          <div className="divide-y divide-slate-100">
            {notifications.slice(0, 4).map((n) => (
              <div key={n.id} className="px-4 py-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{n.title}</span>
                  <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                </div>
                <p className="mt-0.5 text-slate-500 line-clamp-1">{n.message}</p>
              </div>
            ))}
          </div>
        </RvCard>
      </div>

      {/* Quick Action Modals */}
      <RvModal
        open={quickModal !== null}
        onClose={() => setQuickModal(null)}
        title={
          quickModal === "resident"
            ? `Add ${market.terminology.residentSingular}`
            : quickModal === "collect"
            ? "Collect Rent (Mock)"
            : quickModal === "room"
            ? `Add ${market.terminology.unitSingular}`
            : quickModal === "complaint"
            ? "Log Complaint"
            : "Create Maintenance Request"
        }
        description="In-memory Roomvexa prototype action — Demo v1 is untouched"
      >
        {quickModal === "resident" && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!qName.trim()) return;
              addMockResident({
                name: qName.trim(),
                phone: qPhone.trim() || `${market.callingCode} 90000 00000`,
                propertyId: qPropId,
                roomNumber: qRoomNo,
              });
              setQName("");
              setQuickModal(null);
            }}
          >
            <RvInput
              placeholder="Full name"
              value={qName}
              onChange={(e) => setQName(e.target.value)}
              required
            />
            <RvInput
              placeholder={`${market.callingCode} Phone number`}
              value={qPhone}
              onChange={(e) => setQPhone(e.target.value)}
            />
            <RvSelect value={qPropId} onChange={(e) => setQPropId(e.target.value)}>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </RvSelect>
            <div className="flex justify-end gap-2 pt-2">
              <RvButton type="button" variant="outline" size="sm" onClick={() => setQuickModal(null)}>
                Cancel
              </RvButton>
              <RvButton type="submit" size="sm">
                Save Resident
              </RvButton>
            </div>
          </form>
        )}

        {quickModal === "collect" && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              collectMockRent(qCollectId);
              setQuickModal(null);
            }}
          >
            <RvSelect
              value={qCollectId}
              onChange={(e) => setQCollectId(e.target.value)}
            >
              {residents.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} (Due: {formatMoney(Math.max(0, r.rentAmount - r.paidAmount))})
                </option>
              ))}
            </RvSelect>
            <div className="flex justify-end gap-2 pt-2">
              <RvButton type="button" variant="outline" size="sm" onClick={() => setQuickModal(null)}>
                Cancel
              </RvButton>
              <RvButton type="submit" size="sm">
                Record Payment
              </RvButton>
            </div>
          </form>
        )}

        {quickModal === "room" && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              addMockRoom({
                propertyId: qPropId,
                number: qRoomNo || "104",
                roomType: "Twin Share",
                capacity: 2,
              });
              setQuickModal(null);
            }}
          >
            <RvSelect value={qPropId} onChange={(e) => setQPropId(e.target.value)}>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </RvSelect>
            <RvInput
              placeholder="Room number (e.g. 104)"
              value={qRoomNo}
              onChange={(e) => setQRoomNo(e.target.value)}
              required
            />
            <div className="flex justify-end gap-2 pt-2">
              <RvButton type="button" variant="outline" size="sm" onClick={() => setQuickModal(null)}>
                Cancel
              </RvButton>
              <RvButton type="submit" size="sm">
                Add Room
              </RvButton>
            </div>
          </form>
        )}

        {(quickModal === "complaint" || quickModal === "maintenance") && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!qTitle.trim()) return;
              addMockTicket({
                kind: quickModal === "complaint" ? "Complaint" : "Maintenance",
                title: qTitle.trim(),
                propertyId: qPropId,
                roomNumber: qRoomNo,
                priority: "Medium",
              });
              setQTitle("");
              setQuickModal(null);
            }}
          >
            <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Mock ticket creation only
            </div>
            <RvInput
              placeholder="Issue summary"
              value={qTitle}
              onChange={(e) => setQTitle(e.target.value)}
              required
            />
            <div className="flex justify-end gap-2 pt-2">
              <RvButton type="button" variant="outline" size="sm" onClick={() => setQuickModal(null)}>
                Cancel
              </RvButton>
              <RvButton type="submit" size="sm">
                Submit Ticket
              </RvButton>
            </div>
          </form>
        )}
      </RvModal>
    </div>
  );
}
