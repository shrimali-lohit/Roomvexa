"use client";

import { Bell } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import {
  filterNotificationsForRole,
  resolveStaffScope,
} from "@/lib/staff-scope";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

export default function NotificationsPage() {
  const {
    role,
    demoStaffId,
    demoTenantId,
    staff,
    properties,
    tenants,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
  } = usePGStore();

  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });
  const activeTenantId =
    tenants.find((t) => t.id === demoTenantId)?.id ?? tenants[0]?.id ?? null;
  const visibleNotifications = filterNotificationsForRole({
    notifications,
    role,
    staffScope,
    activeTenantId,
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications"
        description="Rent, payments, enquiries, complaints, checkout & system alerts"
        actions={
          visibleNotifications.length > 0 ? (
            <Button size="sm" variant="outline" onClick={markAllNotificationsRead}>
              Mark all read
            </Button>
          ) : undefined
        }
      />

      {visibleNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="There are no notifications for your current account or property scope."
        />
      ) : (
        <div className="space-y-2.5">
          {visibleNotifications.map((n) => (
          <Card
            key={n.id}
            className={!n.read ? "border-[#BFDBFE] bg-[#EFF6FF]/60" : ""}
          >
            <CardContent className="p-4 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={!n.read ? "info" : "default"}>
                    {n.category}
                  </Badge>
                  <p className="text-sm font-semibold text-slate-900">
                    {n.title}
                  </p>
                </div>
                <p className="mt-1 text-xs text-slate-600">{n.description}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className="text-[11px] text-slate-400">{n.timestamp}</span>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="text-[11px] font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </CardContent>
          </Card>
          ))}
        </div>
      )}
    </div>
  );
}
