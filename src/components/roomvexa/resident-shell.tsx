"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  Home,
  Megaphone,
  User,
  Wallet,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { GlobalMockRole } from "@/types/roomvexa-global";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import { RvBadge, RvSelect, RvToastPreview } from "@/components/roomvexa/ui";

const RESIDENT_NAV = [
  { id: "home", label: "Home", href: "/roomvexa/resident", icon: Home },
  { id: "rent", label: "Rent", href: "/roomvexa/resident/rent", icon: Wallet },
  { id: "requests", label: "Requests", href: "/roomvexa/resident/requests", icon: Wrench },
  { id: "notices", label: "Notices", href: "/roomvexa/resident/notices", icon: Megaphone },
  { id: "ai", label: "AI Chat", href: "/roomvexa/resident/assistant", icon: Bot },
  { id: "profile", label: "Profile", href: "/roomvexa/resident/profile", icon: User },
];

export function ResidentPortalShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    market,
    residentNotices,
    setMockRole,
    toastMessage,
    clearToast,
  } = useRoomvexa();

  const unreadNotices = residentNotices.filter((n) => !n.read).length;

  const handleRoleSwitch = (nextRole: GlobalMockRole) => {
    setMockRole(nextRole);
    if (nextRole === "super_admin") {
      router.push("/roomvexa/admin");
    } else if (nextRole !== "resident") {
      router.push("/roomvexa/owner");
    }
  };

  const mobileTabs = [
    RESIDENT_NAV[0],
    RESIDENT_NAV[1],
    RESIDENT_NAV[2],
    RESIDENT_NAV[4],
    RESIDENT_NAV[5],
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex">
      {/* Desktop Resident Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 z-30 border-r border-[#E2E8F0] bg-white">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8] text-white font-bold text-sm">
            RV
          </div>
          <div>
            <span className="text-sm font-bold text-[#1E293B]">ROOMVEXA</span>
            <span className="block text-[10px] font-medium text-[#1D4ED8] uppercase tracking-wider">
              Resident Portal
            </span>
          </div>
        </div>

        <nav
          aria-label="Resident portal navigation"
          className="flex-1 px-3 py-4 space-y-1"
        >
          {RESIDENT_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-[#1D4ED8] text-white"
                    : "text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      active ? "text-white" : "text-[#1D4ED8]"
                    )}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === "notices" && unreadNotices > 0 && (
                  <span className="rounded-full bg-rose-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                    {unreadNotices}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <p className="text-[11px] text-slate-500 text-center">
            {market.countryName} • {market.currencyCode}
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:pl-60 min-w-0">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
          <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8] text-white text-xs font-bold lg:hidden">
                RV
              </div>
              <span className="text-sm font-bold text-slate-900 truncate">
                Resident Portal
              </span>
              <RvBadge tone="blue" className="hidden sm:inline-flex shrink-0">
                MOCK / DEV ONLY
              </RvBadge>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href="/roomvexa/resident/notices"
                aria-label="Resident notices"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
              >
                <Megaphone className="h-4 w-4" />
                {unreadNotices > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
                )}
              </Link>

              <RvSelect
                aria-label="Switch portal (Dev)"
                value="resident"
                onChange={(e) =>
                  handleRoleSwitch(e.target.value as GlobalMockRole)
                }
                className="h-9 w-28 sm:w-32 text-xs shrink-0"
              >
                <option value="resident">Resident</option>
                <option value="owner">Owner Portal</option>
                <option value="super_admin">Super Admin</option>
              </RvSelect>
            </div>
          </div>
        </header>

        <main className="flex-1 px-3 pt-4 pb-24 sm:px-6 sm:pt-6 lg:pb-10 max-w-5xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Resident mobile navigation"
        className="fixed bottom-0 inset-x-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur-sm lg:hidden pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  active ? "text-[#1D4ED8]" : "text-[#64748B] hover:text-[#1D4ED8]"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate max-w-[60px]">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <RvToastPreview
        visible={Boolean(toastMessage)}
        message={toastMessage ?? ""}
        onDismiss={clearToast}
      />
    </div>
  );
}
