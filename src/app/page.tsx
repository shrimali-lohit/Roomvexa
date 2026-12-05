"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bot,
  Building2,
  IndianRupee,
  Megaphone,
  Plus,
  Receipt,
  UserPlus,
  Users,
} from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { DashboardLists } from "@/components/dashboard/dashboard-lists";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import {
  QuickActionModals,
  QuickActionType,
} from "@/components/dashboard/quick-action-modals";
import { StaffOperationsDashboard } from "@/components/dashboard/staff-operations-dashboard";
import { TenantPortalPreview } from "@/components/dashboard/tenant-portal-preview";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { DashboardSkeleton } from "@/components/ui/skeleton";

export default function HomePage() {
  const { hydrated, role, properties, selectedPropertyId } = usePGStore();
  const [activeAction, setActiveAction] = useState<QuickActionType>(null);
  const [preselectedTenantId, setPreselectedTenantId] = useState<
    string | undefined
  >();

  if (!hydrated) {
    return <DashboardSkeleton />;
  }

  if (role === "tenant") {
    return <TenantPortalPreview />;
  }

  if (role === "staff") {
    return <StaffOperationsDashboard />;
  }

  const selectedProperty =
    selectedPropertyId === "all"
      ? null
      : properties.find((p) => p.id === selectedPropertyId);

  const quickActions: {
    id: Exclude<QuickActionType, null>;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    primary?: boolean;
  }[] = [
    { id: "collect_rent", label: "Collect Rent", icon: IndianRupee, primary: true },
    { id: "add_tenant", label: "Add Tenant", icon: Users },
    { id: "add_expense", label: "Add Expense", icon: Receipt },
    { id: "add_property", label: "Add Property", icon: Building2 },
    { id: "add_enquiry", label: "Add Enquiry", icon: UserPlus },
    { id: "create_notice", label: "Create Notice", icon: Megaphone },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={selectedProperty ? selectedProperty.name : "Owner Dashboard"}
        description="Manage your PG business from one phone • November 2026"
        badge={<Badge variant="success">Live Local Store</Badge>}
        actions={
          <Link
            href="/assistant"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "w-full sm:w-auto",
            })}
          >
            <Bot className="h-4 w-4 text-[#1D4ED8]" />
            AI & Help Assistant
          </Link>
        }
      />

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        {quickActions.map((qa) => {
          const Icon = qa.icon;
          return (
            <Button
              key={qa.id}
              variant={qa.primary ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setPreselectedTenantId(undefined);
                setActiveAction(qa.id);
              }}
              className="h-9"
            >
              <Icon className="h-3.5 w-3.5" />
              {qa.label}
              {!qa.primary && <Plus className="h-3 w-3 opacity-60" />}
            </Button>
          );
        })}
      </div>

      {/* KPI Cards */}
      <KpiCards />

      {/* Charts (100% live store data) */}
      <DashboardCharts />

      {/* Operational Lists */}
      <DashboardLists
        onCollectRentForTenant={(tenantId) => {
          setPreselectedTenantId(tenantId);
          setActiveAction("collect_rent");
        }}
      />

      {/* Quick Action Modals */}
      <QuickActionModals
        activeAction={activeAction}
        preselectedTenantId={preselectedTenantId}
        onClose={() => {
          setActiveAction(null);
          setPreselectedTenantId(undefined);
        }}
      />
    </div>
  );
}
