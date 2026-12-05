"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardSkeleton } from "@/components/ui/skeleton";

export function OwnerOnlyGuard({ children }: { children: React.ReactNode }) {
  const { hydrated, role } = usePGStore();

  if (!hydrated) {
    return <DashboardSkeleton />;
  }

  if (role !== "owner") {
    return (
      <div className="mx-auto max-w-lg py-10">
        <Card className="border-amber-200 bg-white">
          <CardContent className="p-6 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-bold text-slate-900">
                Access Restricted
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                This page is restricted to the PG Owner in Demo Mode.{" "}
                {role === "staff"
                  ? "Staff accounts cannot view owner financial reports, expenses, billing plans, or local staff settings."
                  : "Resident accounts do not have access to management pages."}
              </p>
              <p className="text-[11px] text-slate-400">
                Demo-mode UI guard only — server authorization is enforced
                separately by Supabase RLS and RPCs.
              </p>
            </div>
            <div className="pt-1">
              <Link
                href="/"
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                <ArrowLeft className="h-4 w-4" />
                {role === "staff"
                  ? "Return to Staff Dashboard"
                  : "Return to Dashboard"}
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
