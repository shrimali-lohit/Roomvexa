"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Bell,
  CheckCheck,
  User,
  Wallet,
  Wrench,
} from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import type { MockNotification } from "@/lib/roomvexa-mock";
import { cn } from "@/lib/utils";
import { RvBadge, RvButton, RvEmptyState } from "@/components/roomvexa/ui";

type NotificationFilter = "all" | "unread";

function getNotificationRoute(type: MockNotification["type"]): string {
  switch (type) {
    case "Rent Received":
    case "Rent Overdue":
      return "/roomvexa/owner/payments";
    case "New Resident":
      return "/roomvexa/owner/residents";
    case "Maintenance Updated":
    case "Complaint Created":
      return "/roomvexa/owner/maintenance";
    default:
      return "/roomvexa/owner";
  }
}

function NotificationIcon({ type }: { type: MockNotification["type"] }) {
  if (type === "Rent Overdue") {
    return (
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-200/80 bg-amber-50 text-amber-600">
        <Wallet className="h-4 w-4" />
      </div>
    );
  }
  if (type === "Rent Received") {
    return (
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]">
        <Wallet className="h-4 w-4" />
      </div>
    );
  }
  if (type === "New Resident") {
    return (
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]">
        <User className="h-4 w-4" />
      </div>
    );
  }
  if (type === "Maintenance Updated" || type === "Complaint Created") {
    return (
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]">
        <Wrench className="h-4 w-4" />
      </div>
    );
  }
  return (
    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
      <Bell className="h-4 w-4" />
    </div>
  );
}

export default function RoomvexaNotificationsPage() {
  const router = useRouter();
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useRoomvexa();
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [uiError, setUiError] = useState<string | null>(null);

  const isDataReady = Array.isArray(notifications);

  const unreadCount = useMemo(
    () => (isDataReady ? notifications.filter((n) => !n.read).length : 0),
    [isDataReady, notifications]
  );

  const visible = useMemo(() => {
    if (!isDataReady) return [];
    return filter === "unread"
      ? notifications.filter((n) => !n.read)
      : notifications;
  }, [isDataReady, notifications, filter]);

  const handleNotificationClick = (item: MockNotification) => {
    if (!item.read) {
      markNotificationRead(item.id);
    }
    router.push(getNotificationRoute(item.type));
  };

  if (!isDataReady || uiError) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900">
              Unable to load notifications
            </h2>
            <p className="text-xs text-slate-600">
              {uiError ?? "Notification state is currently unavailable."}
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
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs sm:p-5 space-y-4">
        {/* Header */}
        <div className="flex flex-col gap-2 min-[375px]:flex-row min-[375px]:items-center min-[375px]:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Notifications
            </h1>
            <RvBadge tone="neutral">Demo Data</RvBadge>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex self-start min-[375px]:self-auto shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter notifications"
          className="grid grid-cols-2 rounded-full border border-slate-200 bg-slate-50/80 p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            onClick={() => setFilter("all")}
            className={cn(
              "rounded-full py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              filter === "all"
                ? "bg-[#1D4ED8] text-white"
                : "text-slate-700 hover:text-slate-900"
            )}
          >
            All
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "unread"}
            onClick={() => setFilter("unread")}
            className={cn(
              "rounded-full py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              filter === "unread"
                ? "bg-[#1D4ED8] text-white"
                : "text-slate-700 hover:text-slate-900"
            )}
          >
            Unread{unreadCount > 0 ? ` (${unreadCount})` : ""}
          </button>
        </div>

        {/* Notification List */}
        {notifications.length === 0 ? (
          <RvEmptyState
            icon={Bell}
            title="No notifications"
            description="You're all caught up. New alerts will appear here."
          />
        ) : visible.length === 0 ? (
          <RvEmptyState
            icon={Bell}
            title="No unread notifications"
            description="All notifications have been marked as read."
            action={
              <RvButton
                size="sm"
                variant="outline"
                onClick={() => setFilter("all")}
              >
                View All ({notifications.length})
              </RvButton>
            }
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {visible.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => handleNotificationClick(n)}
                className={cn(
                  "flex w-full items-start gap-3 px-1.5 py-3 text-left transition-colors hover:bg-[#EFF6FF] cursor-pointer",
                  !n.read && "bg-[#EFF6FF]"
                )}
              >
                <NotificationIcon type={n.type} />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="truncate text-sm font-bold text-slate-900">
                        {n.title}
                      </span>
                      {!n.read && (
                        <span
                          aria-label="Unread"
                          className="h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]"
                        />
                      )}
                    </div>
                    <span className="shrink-0 whitespace-nowrap text-[11px] font-medium text-slate-400">
                      {n.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {n.message}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
