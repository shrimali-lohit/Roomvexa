"use client";

import React from "react";
import Link from "next/link";
import {
  Bot,
  ChevronRight,
  Home,
  Megaphone,
  User,
  Wallet,
  Wrench,
} from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvCardHeader,
} from "@/components/roomvexa/ui";

export default function ResidentHomePage() {
  const {
    market,
    properties,
    residents,
    payments,
    residentRequests,
    residentNotices,
    formatMoney,
  } = useRoomvexa();

  const me = residents[2] ?? residents[0];
  const myProp = properties.find((p) => p.id === me.propertyId) ?? properties[0];
  const myPayments = payments.filter((p) => p.residentId === me.id);
  const due = Math.max(0, me.rentAmount - me.paidAmount);
  const unreadNotices = residentNotices.filter((n) => !n.read);

  return (
    <div className="space-y-5">
      {/* Welcome Hero */}
      <RvCard className="bg-gradient-to-br from-[#1D4ED8] to-[#1E293B] text-white p-5 sm:p-6 border-[#1D4ED8]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5 min-w-0">
            <RvBadge
              tone="blue"
              className="bg-[#3B82F6]/20 text-[#EFF6FF] border-[#BFDBFE]/30"
            >
              My Stay • {market.countryName}
            </RvBadge>
            <h1 className="text-xl sm:text-2xl font-bold truncate">
              Welcome back, {me.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#EFF6FF] flex items-center gap-1.5">
              <Home className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {myProp.name} • Room {me.roomNumber} ({me.bedLabel})
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link href="/roomvexa/resident/rent">
              <RvButton
                size="sm"
                variant="outline"
                className="border-[#BFDBFE]/40 bg-white/10 text-white hover:bg-white/20"
              >
                <Wallet className="h-4 w-4" />
                Rent &amp; Receipts
              </RvButton>
            </Link>
            <Link href="/roomvexa/resident/requests">
              <RvButton
                size="sm"
                variant="outline"
                className="border-[#BFDBFE]/40 bg-white/10 text-white hover:bg-white/20"
              >
                <Wrench className="h-4 w-4" />
                New Request
              </RvButton>
            </Link>
          </div>
        </div>
      </RvCard>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <RvCard className="p-4">
          <p className="text-xs text-slate-500">Monthly Rent</p>
          <p className="mt-1 text-lg sm:text-xl font-bold text-slate-900 truncate">
            {formatMoney(me.rentAmount)}
          </p>
          <p className="text-[11px] text-slate-500">Due 5th / month</p>
        </RvCard>

        <RvCard className="p-4">
          <p className="text-xs text-slate-500">Outstanding</p>
          <p
            className={`mt-1 text-lg sm:text-xl font-bold truncate ${
              due > 0 ? "text-amber-700" : "text-emerald-700"
            }`}
          >
            {formatMoney(due)}
          </p>
          <p className="text-[11px] text-slate-500">
            {due > 0 ? "Partial paid" : "All clear"}
          </p>
        </RvCard>

        <RvCard className="p-4">
          <p className="text-xs text-slate-500">Open Requests</p>
          <p className="mt-1 text-lg sm:text-xl font-bold text-slate-900">
            {residentRequests.filter((r) => r.status !== "Resolved").length}
          </p>
          <p className="text-[11px] text-slate-500">Maintenance &amp; help</p>
        </RvCard>

        <RvCard className="p-4">
          <p className="text-xs text-slate-500">Unread Notices</p>
          <p className="mt-1 text-lg sm:text-xl font-bold text-[#1D4ED8]">
            {unreadNotices.length}
          </p>
          <p className="text-[11px] text-slate-500">Announcements</p>
        </RvCard>
      </div>

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Pay / View Rent", href: "/roomvexa/resident/rent", icon: Wallet },
          { label: "Log Issue", href: "/roomvexa/resident/requests", icon: Wrench },
          { label: "Ask AI Assistant", href: "/roomvexa/resident/assistant", icon: Bot },
          { label: "My Profile", href: "/roomvexa/resident/profile", icon: User },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <RvCard className="p-3.5 flex items-center justify-between hover:border-[#BFDBFE] transition-colors">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <Icon className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
              </RvCard>
            </Link>
          );
        })}
      </div>

      {/* Recent Payments, Requests, Notices */}
      <div className="grid gap-4 md:grid-cols-3">
        <RvCard>
          <RvCardHeader
            title="Recent Payments"
            action={
              <Link
                href="/roomvexa/resident/rent"
                className="text-xs font-medium text-[#1D4ED8] hover:underline"
              >
                All
              </Link>
            }
          />
          <div className="divide-y divide-slate-100">
            {myPayments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">{p.receiptNo}</p>
                  <p className="text-slate-500">{p.date}</p>
                </div>
                <span className="font-bold text-emerald-700">
                  {formatMoney(p.amount)}
                </span>
              </div>
            ))}
          </div>
        </RvCard>

        <RvCard>
          <RvCardHeader
            title="Recent Requests"
            action={
              <Link
                href="/roomvexa/resident/requests"
                className="text-xs font-medium text-[#1D4ED8] hover:underline"
              >
                View
              </Link>
            }
          />
          <div className="divide-y divide-slate-100">
            {residentRequests.slice(0, 3).map((r) => (
              <div key={r.id} className="px-4 py-3 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 truncate">
                    {r.title}
                  </span>
                  <RvBadge
                    tone={r.status === "Resolved" ? "success" : "blue"}
                    className="shrink-0"
                  >
                    {r.status}
                  </RvBadge>
                </div>
                <p className="text-slate-500">
                  {r.code} • {r.category}
                </p>
              </div>
            ))}
          </div>
        </RvCard>

        <RvCard>
          <RvCardHeader
            title="Latest Notices"
            action={
              <Link
                href="/roomvexa/resident/notices"
                className="text-xs font-medium text-[#1D4ED8] hover:underline flex items-center gap-1"
              >
                <Megaphone className="h-3.5 w-3.5" />
                All
              </Link>
            }
          />
          <div className="divide-y divide-slate-100">
            {residentNotices.slice(0, 3).map((n) => (
              <div key={n.id} className="px-4 py-3 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 truncate">
                    {n.title}
                  </span>
                  {!n.read && <RvBadge tone="warning">New</RvBadge>}
                </div>
                <p className="text-slate-500 line-clamp-1">{n.summary}</p>
              </div>
            ))}
          </div>
        </RvCard>
      </div>
    </div>
  );
}
