"use client";

import React, { useState } from "react";
import { RotateCcw, ShieldAlert } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { OwnerOnlyGuard } from "@/components/auth/owner-only-guard";
import { PG_SCHEMA_VERSION } from "@/lib/pg-storage";
import { cn } from "@/lib/utils";
import { UserRole } from "@/types/pg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageHeader } from "@/components/ui/page-header";

function SettingsContent() {
  const { role, setRole, resetDemoData } = usePGStore();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        description="Demo role preview, local-first storage management, and architecture status"
      />

      <Card className="border-amber-200 bg-amber-50/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2 text-amber-900">
            <ShieldAlert className="h-4 w-4 text-amber-600" />
            Local-First Development Storage (Phase 2.1)
          </CardTitle>
          <CardDescription className="text-amber-800">
            All changes are persisted locally in your browser&apos;s{" "}
            <code className="font-mono">localStorage</code> (schema v
            {PG_SCHEMA_VERSION}). This is a local-first foundation — it does not
            provide multi-user sync, server authentication, or database security.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Active Demo Role</CardTitle>
          <CardDescription>
            Preview how Owner, Staff, and Tenant experiences differ in the UI.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {(["owner", "staff", "tenant"] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={cn(
                "rounded-xl px-4 py-2 text-xs font-semibold capitalize border transition-colors cursor-pointer",
                role === r
                  ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              {r}
            </button>
          ))}
          <Badge variant="info" className="ml-auto self-center">
            Repository-backed local store
          </Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Reset Demo Data</CardTitle>
          <CardDescription>
            Clear all locally saved changes in this browser and restore the initial
            3 PG properties, 24 tenants, payments, expenses, and complaints.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
            onClick={() => setConfirmResetOpen(true)}
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={resetDemoData}
        title="Reset Demo Data?"
        description="This will erase all properties, tenants, rent payments, expenses, and complaint updates saved in localStorage and restore the original demo dataset."
        confirmLabel="Yes, Reset Everything"
      />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <OwnerOnlyGuard>
      <SettingsContent />
    </OwnerOnlyGuard>
  );
}
