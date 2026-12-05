"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Building2,
  ChevronRight,
  FileDown,
  Info,
  Receipt,
  Users,
  Wrench,
} from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import { cn } from "@/lib/utils";
import {
  RvBadge,
  RvButton,
  RvEmptyState,
  RvSelect,
} from "@/components/roomvexa/ui";

type ReportId =
  | "occupancy"
  | "rent_collection"
  | "revenue_expense"
  | "resident"
  | "maintenance"
  | "export";

type ExportCategory =
  | "properties"
  | "rooms"
  | "residents"
  | "payments"
  | "maintenance";

const REPORT_MENU: {
  id: ReportId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "occupancy", label: "Occupancy Report", icon: Building2 },
  { id: "rent_collection", label: "Rent Collection", icon: Receipt },
  { id: "revenue_expense", label: "Revenue & Expense", icon: BarChart3 },
  { id: "resident", label: "Resident Report", icon: Users },
  { id: "maintenance", label: "Maintenance Report", icon: Wrench },
  { id: "export", label: "Export Data (CSV/PDF)", icon: FileDown },
];

const EXPORT_CATEGORY_LABELS: Record<ExportCategory, string> = {
  properties: "Properties",
  rooms: "Rooms & Beds",
  residents: "Residents",
  payments: "Rent & Payments",
  maintenance: "Maintenance",
};

function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function formatMonthLabel(monthKey: string): string {
  const [yStr, mStr] = monthKey.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  if (!y || !m || m < 1 || m > 12) return monthKey;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(y, m - 1, 1));
}

function escapeCsvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function triggerCsvDownload(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const csv = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function RoomvexaReportsPage() {
  const {
    selectedPropertyId,
    properties,
    rooms,
    residents,
    payments,
    tickets,
    formatMoney,
    showToast,
  } = useRoomvexa();

  const [activeReport, setActiveReport] = useState<ReportId | null>(null);
  const [propertyFilter, setPropertyFilter] = useState<string>(
    selectedPropertyId || "all"
  );
  const currentMonthKey = useMemo(() => getCurrentMonthKey(), []);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);

  const [exportCategories, setExportCategories] = useState<ExportCategory[]>([
    "properties",
    "residents",
    "payments",
  ]);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const isDataReady =
    Array.isArray(properties) &&
    Array.isArray(rooms) &&
    Array.isArray(residents) &&
    Array.isArray(payments) &&
    Array.isArray(tickets);

  const scopedProperties = useMemo(() => {
    if (!isDataReady) return [];
    return propertyFilter === "all"
      ? properties
      : properties.filter((p) => p.id === propertyFilter);
  }, [isDataReady, properties, propertyFilter]);

  const scopedRooms = useMemo(() => {
    if (!isDataReady) return [];
    return propertyFilter === "all"
      ? rooms
      : rooms.filter((r) => r.propertyId === propertyFilter);
  }, [isDataReady, rooms, propertyFilter]);

  const scopedResidents = useMemo(() => {
    if (!isDataReady) return [];
    return propertyFilter === "all"
      ? residents
      : residents.filter((r) => r.propertyId === propertyFilter);
  }, [isDataReady, residents, propertyFilter]);

  const scopedPayments = useMemo(() => {
    if (!isDataReady) return [];
    return propertyFilter === "all"
      ? payments
      : payments.filter((p) => p.propertyId === propertyFilter);
  }, [isDataReady, payments, propertyFilter]);

  const scopedTickets = useMemo(() => {
    if (!isDataReady) return [];
    return propertyFilter === "all"
      ? tickets
      : tickets.filter((t) => t.propertyId === propertyFilter);
  }, [isDataReady, tickets, propertyFilter]);

  const monthOptions = useMemo(() => {
    const set = new Set<string>([currentMonthKey]);
    const [cy, cm] = currentMonthKey.split("-").map(Number);
    if (cy && cm) {
      for (let offset = -5; offset <= 1; offset += 1) {
        const d = new Date(cy, cm - 1 + offset, 1);
        set.add(
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
        );
      }
    }
    for (const p of scopedPayments) {
      if (/^\d{4}-\d{2}/.test(p.date)) set.add(p.date.slice(0, 7));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [currentMonthKey, scopedPayments]);

  // 1. Occupancy calculations
  const occupancyStats = useMemo(() => {
    const totalProperties = scopedProperties.length;
    const totalRooms = scopedProperties.reduce((s, p) => s + p.totalRooms, 0);
    const totalBeds = scopedProperties.reduce((s, p) => s + p.totalBeds, 0);
    const occupiedBeds = scopedProperties.reduce(
      (s, p) => s + p.occupiedBeds,
      0
    );
    const vacantBeds = Math.max(0, totalBeds - occupiedBeds);
    const occupiedRoomsCount =
      scopedRooms.length > 0
        ? scopedRooms.filter((r) =>
            r.beds.some((b) => b.status === "Occupied")
          ).length
        : Math.round(
            totalBeds > 0 ? (occupiedBeds / totalBeds) * totalRooms : 0
          );
    const vacantRoomsCount = Math.max(0, totalRooms - occupiedRoomsCount);
    const occupancyPct =
      totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    return {
      totalProperties,
      totalRooms,
      totalBeds,
      occupiedBeds,
      vacantBeds,
      occupiedRoomsCount,
      vacantRoomsCount,
      occupancyPct,
    };
  }, [scopedProperties, scopedRooms]);

  // 2. Rent Collection calculations
  const rentCollectionStats = useMemo(() => {
    const eligible = scopedResidents.filter(
      (r) => !r.moveInDate || r.moveInDate.slice(0, 7) <= selectedMonth
    );
    const monthPaid = scopedPayments.filter(
      (p) => p.date.startsWith(selectedMonth) && p.status === "Paid"
    );
    const paidByResident = new Map<string, number>();
    for (const p of monthPaid) {
      paidByResident.set(
        p.residentId,
        (paidByResident.get(p.residentId) ?? 0) + p.amount
      );
    }

    const totalExpected = eligible.reduce((s, r) => s + r.rentAmount, 0);
    const totalCollected = monthPaid.reduce((s, p) => s + p.amount, 0);
    const pendingRent = Math.max(0, totalExpected - totalCollected);
    const collectionPct =
      totalExpected > 0
        ? Math.min(100, Math.round((totalCollected / totalExpected) * 100))
        : 0;

    const pendingResidents = eligible
      .map((r) => {
        const paid = paidByResident.get(r.id) ?? 0;
        const due = Math.max(0, r.rentAmount - paid);
        return { resident: r, paid, due };
      })
      .filter((item) => item.due > 0);

    return {
      totalExpected,
      totalCollected,
      pendingRent,
      collectionPct,
      pendingResidents,
      monthPaid,
    };
  }, [scopedResidents, scopedPayments, selectedMonth]);

  // 3. Revenue & Expense (strictly from actual payment records; expenses unavailable)
  const revenueStats = useMemo(() => {
    const paid = scopedPayments.filter((p) => p.status === "Paid");
    const totalIncome = paid.reduce((s, p) => s + p.amount, 0);
    const byMonth = new Map<string, number>();
    for (const p of paid) {
      const mKey = p.date.slice(0, 7);
      byMonth.set(mKey, (byMonth.get(mKey) ?? 0) + p.amount);
    }
    const monthlyBreakdown = Array.from(byMonth.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([monthKey, income]) => ({
        monthKey,
        label: formatMonthLabel(monthKey),
        income,
      }));
    return { totalIncome, monthlyBreakdown };
  }, [scopedPayments]);

  // 4. Resident calculations
  const residentStats = useMemo(() => {
    const total = scopedResidents.length;
    const active = scopedResidents.filter((r) => r.status === "Active").length;
    const pending = scopedResidents.filter(
      (r) => r.status === "Pending"
    ).length;
    const overdue = scopedResidents.filter(
      (r) => r.status === "Overdue"
    ).length;
    return { total, active, pending, overdue };
  }, [scopedResidents]);

  // 5. Maintenance calculations
  const maintenanceStats = useMemo(() => {
    const total = scopedTickets.length;
    const open = scopedTickets.filter((t) => t.status === "Open").length;
    const inProgress = scopedTickets.filter(
      (t) => t.status === "In Progress"
    ).length;
    const resolved = scopedTickets.filter(
      (t) => t.status === "Resolved"
    ).length;
    const high = scopedTickets.filter((t) => t.priority === "High").length;
    const medium = scopedTickets.filter((t) => t.priority === "Medium").length;
    const low = scopedTickets.filter((t) => t.priority === "Low").length;
    return { total, open, inProgress, resolved, high, medium, low };
  }, [scopedTickets]);

  const toggleExportCategory = (cat: ExportCategory) => {
    setExportStatus(null);
    setExportCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleDownloadCsv = () => {
    if (exportCategories.length === 0) {
      setExportStatus("Select at least one category to export.");
      return;
    }

    const exportedFiles: string[] = [];
    const stamp = new Date().toISOString().slice(0, 10);

    if (exportCategories.includes("properties")) {
      const name = `roomvexa-properties-${stamp}.csv`;
      triggerCsvDownload(
        name,
        ["ID", "Name", "City", "Type", "Total Rooms", "Total Beds", "Occupied Beds", "Status"],
        scopedProperties.map((p) => [
          p.id,
          p.name,
          p.city,
          p.propertyType,
          p.totalRooms,
          p.totalBeds,
          p.occupiedBeds,
          p.status,
        ])
      );
      exportedFiles.push(name);
    }

    if (exportCategories.includes("rooms")) {
      const name = `roomvexa-rooms-beds-${stamp}.csv`;
      const rows: (string | number)[][] = [];
      for (const room of scopedRooms) {
        const propName =
          properties.find((p) => p.id === room.propertyId)?.name ??
          room.propertyId;
        for (const bed of room.beds) {
          rows.push([
            propName,
            room.number,
            room.floor,
            room.roomType,
            bed.label,
            bed.status,
            bed.residentName ?? "",
            formatMoney(bed.monthlyRate),
          ]);
        }
      }
      triggerCsvDownload(
        name,
        ["Property", "Room", "Floor", "Type", "Bed", "Status", "Resident", "Monthly Rate"],
        rows
      );
      exportedFiles.push(name);
    }

    if (exportCategories.includes("residents")) {
      const name = `roomvexa-residents-${stamp}.csv`;
      triggerCsvDownload(
        name,
        ["ID", "Name", "Email", "Phone", "Property", "Room", "Bed", "Move-in", "Status", "Monthly Rent"],
        scopedResidents.map((r) => [
          r.id,
          r.name,
          r.email,
          r.phone,
          properties.find((p) => p.id === r.propertyId)?.name ?? r.propertyId,
          r.roomNumber,
          r.bedLabel,
          r.moveInDate,
          r.status,
          formatMoney(r.rentAmount),
        ])
      );
      exportedFiles.push(name);
    }

    if (exportCategories.includes("payments")) {
      const name = `roomvexa-payments-${stamp}.csv`;
      triggerCsvDownload(
        name,
        ["Receipt No", "Resident", "Property", "Date", "Method", "Status", "Amount"],
        scopedPayments.map((p) => [
          p.receiptNo,
          p.residentName,
          properties.find((pr) => pr.id === p.propertyId)?.name ?? p.propertyId,
          p.date,
          p.method,
          p.status,
          formatMoney(p.amount),
        ])
      );
      exportedFiles.push(name);
    }

    if (exportCategories.includes("maintenance")) {
      const name = `roomvexa-maintenance-${stamp}.csv`;
      triggerCsvDownload(
        name,
        ["Code", "Category", "Title", "Property", "Room", "Resident", "Priority", "Status", "Assigned Staff", "Reported"],
        scopedTickets.map((t) => [
          t.code,
          t.kind,
          t.title,
          properties.find((p) => p.id === t.propertyId)?.name ?? t.propertyId,
          t.roomNumber,
          t.residentName,
          t.priority,
          t.status,
          t.assignedStaff,
          t.createdAt,
        ])
      );
      exportedFiles.push(name);
    }

    const message = `Exported ${exportedFiles.length} CSV file(s): ${exportedFiles.join(", ")}`;
    setExportStatus(message);
    showToast(`Exported ${exportedFiles.length} CSV file(s)`);
  };

  if (!isDataReady) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-white p-5 shadow-2xs">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <p className="text-xs text-slate-700">
            Report data is currently unavailable.
          </p>
        </div>
      </div>
    );
  }

  // Main Reports Menu View (exact screenshot layout)
  if (!activeReport) {
    return (
      <div className="mx-auto w-full max-w-md space-y-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Reports
            </h1>
            <RvBadge tone="neutral">Demo Data</RvBadge>
          </div>

          <div className="space-y-2.5">
            {REPORT_MENU.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setExportStatus(null);
                    setActiveReport(item.id);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3.5 text-left shadow-2xs transition-colors hover:border-[#BFDBFE] hover:bg-[#EFF6FF] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {item.label}
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const activeMeta = REPORT_MENU.find((r) => r.id === activeReport)!;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs sm:p-5 space-y-4">
        {/* Report Sub-view Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              aria-label="Back to Reports"
              onClick={() => setActiveReport(null)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="truncate text-lg font-bold tracking-tight text-slate-900">
              {activeMeta.label}
            </h1>
          </div>
          <RvBadge tone="neutral">Demo Data</RvBadge>
        </div>

        {/* Shared Property Filter */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <RvSelect
            aria-label="Filter report by property"
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="h-9 text-xs"
          >
            <option value="all">All Properties ({properties.length})</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </RvSelect>

          {activeReport === "rent_collection" && (
            <RvSelect
              aria-label="Select report month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-9 text-xs"
            >
              {monthOptions.map((mKey) => (
                <option key={mKey} value={mKey}>
                  {formatMonthLabel(mKey)}
                </option>
              ))}
            </RvSelect>
          )}
        </div>

        {/* 1. OCCUPANCY REPORT */}
        {activeReport === "occupancy" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Properties</p>
                <p className="mt-0.5 text-lg font-bold text-slate-900">
                  {occupancyStats.totalProperties}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Total Rooms</p>
                <p className="mt-0.5 text-lg font-bold text-slate-900">
                  {occupancyStats.totalRooms}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Occupied Rooms</p>
                <p className="mt-0.5 text-lg font-bold text-[#1D4ED8]">
                  {occupancyStats.occupiedRoomsCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Vacant Rooms</p>
                <p className="mt-0.5 text-lg font-bold text-slate-700">
                  {occupancyStats.vacantRoomsCount}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  Bed Occupancy ({occupancyStats.occupiedBeds}/
                  {occupancyStats.totalBeds} beds)
                </span>
                <span className="font-bold text-[#1D4ED8]">
                  {occupancyStats.occupancyPct}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#1D4ED8]"
                  style={{ width: `${occupancyStats.occupancyPct}%` }}
                />
              </div>
            </div>

            {scopedProperties.length === 0 ? (
              <RvEmptyState
                icon={Building2}
                title="No properties"
                description="No property occupancy data available."
              />
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-800">
                  Property-wise Breakdown
                </p>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {scopedProperties.map((p) => {
                    const pct =
                      p.totalBeds > 0
                        ? Math.round((p.occupiedBeds / p.totalBeds) * 100)
                        : 0;
                    return (
                      <div key={p.id} className="p-3 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">
                            {p.name}
                          </span>
                          <span className="font-bold text-[#1D4ED8]">
                            {pct}%
                          </span>
                        </div>
                        <p className="text-slate-500">
                          {p.occupiedBeds}/{p.totalBeds} beds occupied &middot;{" "}
                          {p.totalRooms} rooms
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. RENT COLLECTION REPORT */}
        {activeReport === "rent_collection" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Expected</p>
                <p className="mt-0.5 text-base font-bold text-slate-900">
                  {formatMoney(rentCollectionStats.totalExpected)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Collected</p>
                <p className="mt-0.5 text-base font-bold text-emerald-700">
                  {formatMoney(rentCollectionStats.totalCollected)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Pending</p>
                <p className="mt-0.5 text-base font-bold text-rose-600">
                  {formatMoney(rentCollectionStats.pendingRent)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Collection %</p>
                <p className="mt-0.5 text-base font-bold text-[#1D4ED8]">
                  {rentCollectionStats.collectionPct}%
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-800">
                Property-wise Collection ({formatMonthLabel(selectedMonth)})
              </p>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {scopedProperties.map((p) => {
                  const collected = rentCollectionStats.monthPaid
                    .filter((pay) => pay.propertyId === p.id)
                    .reduce((s, pay) => s + pay.amount, 0);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs"
                    >
                      <span className="font-medium text-slate-900">
                        {p.name}
                      </span>
                      <span className="font-bold text-emerald-700">
                        {formatMoney(collected)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-800">
                Pending Resident Dues ({rentCollectionStats.pendingResidents.length})
              </p>
              {rentCollectionStats.pendingResidents.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                  No pending dues for {formatMonthLabel(selectedMonth)}.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {rentCollectionStats.pendingResidents.map(
                    ({ resident, due }) => (
                      <div
                        key={resident.id}
                        className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">
                            {resident.name}
                          </p>
                          <p className="text-slate-500">
                            Room {resident.roomNumber}
                          </p>
                        </div>
                        <span className="font-bold text-rose-600">
                          {formatMoney(due)}
                        </span>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. REVENUE & EXPENSE REPORT */}
        {activeReport === "revenue_expense" && (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p>
                Expense tracking is not connected in the Roomvexa context yet.
                Income is calculated from recorded payments; expenses and net
                profit are marked unavailable rather than fabricated.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Total Income</p>
                <p className="mt-0.5 text-lg font-bold text-emerald-700">
                  {formatMoney(revenueStats.totalIncome)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Expenses</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-500">
                  Not Available
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Net Balance</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-500">
                  Unavailable
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-800">
                Month-wise Recorded Income
              </p>
              {revenueStats.monthlyBreakdown.length === 0 ? (
                <RvEmptyState
                  icon={BarChart3}
                  title="No income records"
                  description="No recorded payments found for this property scope."
                />
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {revenueStats.monthlyBreakdown.map((row) => (
                    <div
                      key={row.monthKey}
                      className="flex items-center justify-between px-3 py-2.5 text-xs"
                    >
                      <span className="font-medium text-slate-800">
                        {row.label}
                      </span>
                      <span className="font-bold text-emerald-700">
                        {formatMoney(row.income)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. RESIDENT REPORT */}
        {activeReport === "resident" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Total Residents</p>
                <p className="mt-0.5 text-lg font-bold text-slate-900">
                  {residentStats.total}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Active</p>
                <p className="mt-0.5 text-lg font-bold text-emerald-700">
                  {residentStats.active}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Pending</p>
                <p className="mt-0.5 text-lg font-bold text-amber-700">
                  {residentStats.pending}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Vacant Beds</p>
                <p className="mt-0.5 text-lg font-bold text-[#1D4ED8]">
                  {occupancyStats.vacantBeds}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-800">
                Property-wise Resident Distribution
              </p>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {scopedProperties.map((p) => {
                  const count = scopedResidents.filter(
                    (r) => r.propertyId === p.id
                  ).length;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between px-3 py-2.5 text-xs"
                    >
                      <span className="font-medium text-slate-900">
                        {p.name}
                      </span>
                      <span className="font-bold text-[#1D4ED8]">
                        {count} residents
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-800">
                Resident Directory ({scopedResidents.length})
              </p>
              {scopedResidents.length === 0 ? (
                <RvEmptyState
                  icon={Users}
                  title="No residents"
                  description="No residents found for the selected property."
                />
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {scopedResidents.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">
                          {r.name}
                        </p>
                        <p className="text-slate-500">
                          Room {r.roomNumber} &middot; {r.bedLabel}
                        </p>
                      </div>
                      <RvBadge
                        tone={
                          r.status === "Active"
                            ? "success"
                            : r.status === "Overdue"
                            ? "danger"
                            : "warning"
                        }
                      >
                        {r.status}
                      </RvBadge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 5. MAINTENANCE REPORT */}
        {activeReport === "maintenance" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Total Requests</p>
                <p className="mt-0.5 text-lg font-bold text-slate-900">
                  {maintenanceStats.total}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Open</p>
                <p className="mt-0.5 text-lg font-bold text-[#1D4ED8]">
                  {maintenanceStats.open}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">In Progress</p>
                <p className="mt-0.5 text-lg font-bold text-amber-700">
                  {maintenanceStats.inProgress}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">Resolved</p>
                <p className="mt-0.5 text-lg font-bold text-emerald-700">
                  {maintenanceStats.resolved}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
              <p className="font-semibold text-slate-800">Priority Breakdown</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-rose-50 py-2 text-rose-700 font-semibold">
                  High: {maintenanceStats.high}
                </div>
                <div className="rounded-lg bg-amber-50 py-2 text-amber-800 font-semibold">
                  Medium: {maintenanceStats.medium}
                </div>
                <div className="rounded-lg bg-emerald-50 py-2 text-emerald-700 font-semibold">
                  Low: {maintenanceStats.low}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-800">
                Property-wise Breakdown
              </p>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {scopedProperties.map((p) => {
                  const count = scopedTickets.filter(
                    (t) => t.propertyId === p.id
                  ).length;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between px-3 py-2.5 text-xs"
                    >
                      <span className="font-medium text-slate-900">
                        {p.name}
                      </span>
                      <span className="font-bold text-[#1D4ED8]">
                        {count} ticket(s)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 6. EXPORT DATA (CSV/PDF) */}
        {activeReport === "export" && (
          <div className="space-y-4 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-slate-800">
                Select Data Categories to Export
              </p>
              <div className="space-y-2">
                {(Object.keys(EXPORT_CATEGORY_LABELS) as ExportCategory[]).map(
                  (cat) => {
                    const checked = exportCategories.includes(cat);
                    return (
                      <label
                        key={cat}
                        className={cn(
                          "flex items-center justify-between rounded-xl border px-3.5 py-2.5 cursor-pointer transition-colors",
                          checked
                            ? "border-[#BFDBFE] bg-[#EFF6FF]"
                            : "border-slate-200 bg-white"
                        )}
                      >
                        <span className="font-medium text-slate-900">
                          {EXPORT_CATEGORY_LABELS[cat]}
                        </span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleExportCategory(cat)}
                          className="h-4 w-4 accent-[#1D4ED8]"
                        />
                      </label>
                    );
                  }
                )}
              </div>
            </div>

            {exportStatus && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
                {exportStatus}
              </div>
            )}

            <div className="space-y-2">
              <RvButton
                type="button"
                onClick={handleDownloadCsv}
                className="h-11 w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
              >
                <FileDown className="h-4 w-4" />
                Download CSV
              </RvButton>
              <RvButton
                type="button"
                variant="outline"
                disabled
                className="h-10 w-full"
              >
                PDF Export (Not Yet Supported)
              </RvButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
