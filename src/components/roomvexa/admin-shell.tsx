"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Building,
  CreditCard,
  Globe,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  ShieldAlert,
  Tag,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { GlobalMockRole } from "@/types/roomvexa-global";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import { RvBadge, RvSelect, RvToastPreview } from "@/components/roomvexa/ui";

const ADMIN_NAV = [
  { id: "saas", label: "SaaS Dashboard", href: "/roomvexa/admin", icon: LayoutDashboard },
  { id: "orgs", label: "Organizations", href: "/roomvexa/admin/organizations", icon: Building },
  { id: "markets", label: "Markets", href: "/roomvexa/admin/markets", icon: Globe },
  { id: "plans", label: "Plans & Pricing", href: "/roomvexa/admin/plans", icon: CreditCard },
  { id: "subs", label: "Subscriptions", href: "/roomvexa/admin/subscriptions", icon: Wallet },
  { id: "coupons", label: "Coupons", href: "/roomvexa/admin/coupons", icon: Tag },
  { id: "usage", label: "Usage & Costs", href: "/roomvexa/admin/usage", icon: Activity },
  { id: "support", label: "Support & Audit", href: "/roomvexa/admin/support", icon: LifeBuoy },
];

export function SuperAdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { setMockRole, toastMessage, clearToast } = useRoomvexa();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentNav =
    ADMIN_NAV.find((n) => n.href === pathname) ?? ADMIN_NAV[0];

  const handleRoleSwitch = (nextRole: GlobalMockRole) => {
    setMockRole(nextRole);
    if (nextRole === "resident") {
      router.push("/roomvexa/resident");
    } else if (nextRole !== "super_admin") {
      router.push("/roomvexa/owner");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex">
      {/* Dark Navy/Slate Super Admin Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-30 border-r border-slate-800 bg-slate-950 text-slate-100">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8] text-white font-bold text-sm">
            SA
          </div>
          <div>
            <span className="text-sm font-bold tracking-tight text-white">
              ROOMVEXA
            </span>
            <span className="block text-[10px] font-medium text-[#3B82F6] uppercase tracking-wider">
              Super Admin Console
            </span>
          </div>
        </div>

        <nav
          aria-label="Super Admin navigation"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
        >
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-[#1D4ED8] text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-white" : "text-[#3B82F6]"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-3 space-y-2">
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-2.5 text-[11px] text-slate-400 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#3B82F6] shrink-0" />
            <span>Platform Control Center</span>
          </div>
          <Link
            href="/"
            className="block text-center rounded-lg border border-slate-800 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-slate-800"
          >
            Back to Demo v1
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
          <div className="flex h-14 sm:h-16 items-center justify-between gap-2 px-3 sm:px-6 max-w-7xl mx-auto">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
                aria-label="Open Super Admin menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span>Super Admin</span>
                  <span>/</span>
                  <span className="font-medium text-slate-700">
                    {currentNav.label}
                  </span>
                </div>
                <span className="text-sm font-bold text-slate-900 truncate block">
                  {currentNav.label}
                </span>
              </div>
              <RvBadge tone="navy" className="hidden md:inline-flex shrink-0">
                MOCK / DEV ONLY
              </RvBadge>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <RvSelect
                aria-label="Switch portal (Admin Dev)"
                value="super_admin"
                onChange={(e) =>
                  handleRoleSwitch(e.target.value as GlobalMockRole)
                }
                className="h-9 w-28 sm:w-36 text-xs"
              >
                <option value="super_admin">Super Admin</option>
                <option value="owner">Owner Portal</option>
                <option value="resident">Resident Portal</option>
              </RvSelect>
            </div>
          </div>
        </header>

        <main className="flex-1 px-3 pt-4 pb-12 sm:px-6 sm:pt-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="h-full w-72 bg-slate-950 text-slate-100 p-4 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-sm font-bold text-white">
                Super Admin Console
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close Super Admin menu"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-3 flex-1 space-y-1 overflow-y-auto">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium",
                      active
                        ? "bg-[#1D4ED8] text-white"
                        : "text-slate-200 hover:bg-slate-800"
                    )}
                  >
                    <Icon className="h-4 w-4 text-[#3B82F6]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="mt-3 block text-center rounded-xl border border-slate-800 py-2 text-xs font-medium text-slate-200"
            >
              Back to Demo v1
            </Link>
          </div>
        </div>
      )}

      <RvToastPreview
        visible={Boolean(toastMessage)}
        message={toastMessage ?? ""}
        onDismiss={clearToast}
      />
    </div>
  );
}
