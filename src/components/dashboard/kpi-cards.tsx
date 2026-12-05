"use client";

import {
  BedDouble,
  Building2,
  CalendarClock,
  IndianRupee,
  Megaphone,
  MessageSquareWarning,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { formatINR } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

export function KpiCards() {
  const { metrics } = usePGStore();

  return (
    <div className="space-y-3">
      {/* Row 1: Portfolio & Occupancy */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Properties & Rooms
              </span>
              <Building2 className="h-4 w-4 text-[#1D4ED8]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {metrics.totalProperties}{" "}
              <span className="text-sm font-normal text-slate-500">
                PGs • {metrics.totalRooms} Rooms
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.activeTenants} Active • {metrics.totalTenants} Total Tenants
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Bed Occupancy
              </span>
              <BedDouble className="h-4 w-4 text-[#1D4ED8]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {metrics.occupancyRate}%
              <span className="ml-2 text-xs font-medium text-[#1D4ED8]">
                ({metrics.occupiedBeds}/{metrics.totalBeds} beds)
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.vacantBeds} Vacant • {metrics.reservedBeds} Reserved
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Rent Collected
              </span>
              <IndianRupee className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {formatINR(metrics.rentCollected)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Expected: {formatINR(metrics.rentExpected)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Pending & Overdue
              </span>
              <Wallet className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-amber-600">
              {formatINR(metrics.rentPending)}
            </p>
            <p className="mt-1 text-xs font-medium text-red-600">
              Overdue: {formatINR(metrics.overdueRent)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Financials & Operations */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Monthly Expenses
              </span>
              <Wallet className="h-4 w-4 text-slate-500" />
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900">
              {formatINR(metrics.monthlyExpenses)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Nov 2026 recorded</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Est. Operating Surplus
              </span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <p
              className={`mt-2 text-xl font-bold ${
                metrics.estimatedSurplus >= 0
                  ? "text-emerald-700"
                  : "text-red-600"
              }`}
            >
              {formatINR(metrics.estimatedSurplus)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Collected minus expenses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Notice Period / Checkouts
              </span>
              <CalendarClock className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900">
              {metrics.noticePeriodTenantsCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Beds opening soon
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Open Complaints
              </span>
              <MessageSquareWarning className="h-4 w-4 text-red-500" />
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900">
              {metrics.pendingComplaintsCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
              <Users className="h-3 w-3" /> Open & in progress
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Operations & Deposits */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Maintenance Open
              </span>
              <Wrench className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900">
              {metrics.openMaintenanceCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Active repair requests
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Active Notices
              </span>
              <Megaphone className="h-4 w-4 text-[#1D4ED8]" />
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900">
              {metrics.activeNoticesCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Published on notice board
            </p>
          </CardContent>
        </Card>

        <Card className="col-span-2 lg:col-span-1">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Security Deposits Held
              </span>
              <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
            </div>
            <p className="mt-2 text-xl font-bold text-[#1D4ED8]">
              {formatINR(metrics.totalDepositsHeld)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Separate deposit ledger
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
