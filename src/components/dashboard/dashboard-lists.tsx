"use client";

import Link from "next/link";
import {
  CalendarClock,
  IndianRupee,
  MessageCircle,
  MessageSquareWarning,
  Phone,
  Receipt,
} from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import {
  formatDateIN,
  formatINR,
  getTenantBalance,
  getTenantRentStatus,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export function DashboardLists({
  onCollectRentForTenant,
}: {
  onCollectRentForTenant: (tenantId: string) => void;
}) {
  const {
    properties,
    rooms,
    tenants,
    payments,
    complaints,
    selectedPropertyId,
    globalSearch,
  } = usePGStore();

  const q = globalSearch.trim().toLowerCase();

  const filterProp = <T extends { propertyId: string }>(items: T[]) =>
    selectedPropertyId === "all"
      ? items
      : items.filter((i) => i.propertyId === selectedPropertyId);

  const pendingTenants = filterProp(tenants)
    .filter((t) => getTenantBalance(t) > 0)
    .filter((t) =>
      q
        ? t.fullName.toLowerCase().includes(q) ||
          t.phone.toLowerCase().includes(q) ||
          t.tenantCode.toLowerCase().includes(q)
        : true
    )
    .sort((a, b) => {
      const aOver = getTenantRentStatus(a) === "Overdue" ? 0 : 1;
      const bOver = getTenantRentStatus(b) === "Overdue" ? 0 : 1;
      return aOver - bOver;
    });

  const recentPayments = filterProp(payments).slice(0, 5);

  const upcomingCheckouts = filterProp(tenants).filter(
    (t) => t.status === "Notice Period" || t.status === "Checkout Pending"
  );

  const recentComplaints = filterProp(complaints).slice(0, 5);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Pending Rent List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle>Pending & Overdue Rent</CardTitle>
            <CardDescription>
              {pendingTenants.length} tenants with balance due
            </CardDescription>
          </div>
          <Link
            href="/payments"
            className="inline-flex items-center min-h-[36px] sm:min-h-0 px-2 py-1 text-xs font-medium leading-snug text-[#1D4ED8] hover:underline rounded-lg"
          >
            View ledger
          </Link>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {pendingTenants.length === 0 ? (
            <EmptyState
              icon={IndianRupee}
              title="All rent collected!"
              description="No pending or overdue rent for the selected filter."
            />
          ) : (
            pendingTenants.slice(0, 5).map((t) => {
              const prop = properties.find((p) => p.id === t.propertyId);
              const room = rooms.find((r) => r.id === t.roomId);
              const status = getTenantRentStatus(t);
              const balance = getTenantBalance(t);
              const phoneDigits = t.phone.replace(/\D/g, "");
              const waText = encodeURIComponent(
                `Hi ${t.fullName}, gentle reminder that your PG rent balance of ₹${balance.toLocaleString(
                  "en-IN"
                )} for ${prop?.name ?? "PG"} is due. Thank you!`
              );

              return (
                <div
                  key={t.id}
                  className="flex flex-col gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {t.fullName}
                      </p>
                      <Badge
                        variant={
                          status === "Overdue"
                            ? "destructive"
                            : status === "Partial"
                            ? "warning"
                            : "default"
                        }
                      >
                        {status}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">
                      {prop?.name} • Room {room?.roomNumber} • Due {t.dueDay}th
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <span className="text-sm font-bold text-slate-900">
                      {formatINR(balance)}
                    </span>
                    <div className="flex items-center gap-1">
                      <a
                        href={`tel:${t.phone}`}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
                        title="Call tenant"
                        aria-label={`Call ${t.fullName}`}
                      >
                        <Phone className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={`https://wa.me/${phoneDigits}?text=${waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100"
                        title="Manual WhatsApp reminder"
                        aria-label={`WhatsApp ${t.fullName}`}
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </a>
                      <Button
                        size="sm"
                        onClick={() => onCollectRentForTenant(t.id)}
                      >
                        Collect
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Recent Payments */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle>Recent Payments</CardTitle>
            <CardDescription>Latest recorded rent receipts</CardDescription>
          </div>
          <Link
            href="/payments"
            className="inline-flex items-center min-h-[36px] sm:min-h-0 px-2 py-1 text-xs font-medium leading-snug text-[#1D4ED8] hover:underline rounded-lg"
          >
            All payments
          </Link>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {recentPayments.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No payments yet"
              description="Recorded rent payments will appear here."
            />
          ) : (
            recentPayments.map((pay) => {
              const tenant = tenants.find((t) => t.id === pay.tenantId);
              const prop = properties.find((p) => p.id === pay.propertyId);
              return (
                <div
                  key={pay.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {tenant?.fullName ?? "Tenant"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {prop?.name} • {pay.method} • {formatDateIN(pay.date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-700">
                      +{formatINR(pay.amount)}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400">
                      {pay.receiptNo}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Upcoming Checkouts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle>Upcoming Checkouts</CardTitle>
            <CardDescription>Beds scheduled to become vacant</CardDescription>
          </div>
          <Link
            href="/tenants"
            className="inline-flex items-center min-h-[36px] sm:min-h-0 px-2 py-1 text-xs font-medium leading-snug text-[#1D4ED8] hover:underline rounded-lg"
          >
            Manage tenants
          </Link>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {upcomingCheckouts.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="No upcoming checkouts"
              description="Tenants with checkout requests will show here."
            />
          ) : (
            upcomingCheckouts.map((t) => {
              const prop = properties.find((p) => p.id === t.propertyId);
              const room = rooms.find((r) => r.id === t.roomId);
              return (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50/40 p-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {t.fullName}
                    </p>
                    <p className="text-xs text-slate-600">
                      {prop?.name} • Room {room?.roomNumber}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="warning">
                      {formatDateIN(t.checkoutDate ?? "")}
                    </Badge>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Deposit: {formatINR(t.securityDeposit)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Recent Complaints */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle>Recent Complaints</CardTitle>
            <CardDescription>Maintenance & tenant tickets</CardDescription>
          </div>
          <Link
            href="/complaints"
            className="inline-flex items-center min-h-[36px] sm:min-h-0 px-2 py-1 text-xs font-medium leading-snug text-[#1D4ED8] hover:underline rounded-lg"
          >
            View all
          </Link>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {recentComplaints.length === 0 ? (
            <EmptyState
              icon={MessageSquareWarning}
              title="No complaints"
              description="All maintenance tickets are clear."
            />
          ) : (
            recentComplaints.map((c) => {
              const tenant = tenants.find((t) => t.id === c.tenantId);
              const prop = properties.find((p) => p.id === c.propertyId);
              return (
                <div
                  key={c.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-slate-400">
                        {c.complaintCode}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {c.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 line-clamp-1">
                      {c.description}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {tenant?.fullName} • {prop?.name} (Room {c.roomNumber})
                    </p>
                  </div>
                  <Badge
                    variant={
                      c.status === "Resolved"
                        ? "success"
                        : c.status === "In Progress"
                        ? "info"
                        : "warning"
                    }
                  >
                    {c.status}
                  </Badge>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
