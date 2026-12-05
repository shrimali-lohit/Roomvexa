"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BedDouble,
  Bell,
  Bot,
  Building2,
  CreditCard,
  LayoutGrid,
  Lock,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Rocket,
  Settings,
  UserCheck,
  Users,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { GlobalMarketCode, GlobalMockRole } from "@/types/roomvexa-global";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import { RvBadge, RvSelect, RvToastPreview } from "@/components/roomvexa/ui";
import { useOrgContext } from "@/context/org-context";
import { getDemoAuthSession } from "@/lib/demo-auth";

interface NavItem {
  id: string;
  label: string;
  shortLabel?: string;
  href: string;
  legacyHref?: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function OwnerPortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    marketCode,
    setMarketCode,
    market,
    mockRole,
    setMockRole,
    selectedPropertyId,
    setSelectedPropertyId,
    properties,
    notifications,
    toastMessage,
    clearToast,
  } = useRoomvexa();

  // Org-less redirect: real authenticated users without an org go to /onboarding.
  // Demo sessions are localStorage-only and have no org, so we skip them here.
  const { isConnected, loading: orgLoading, organizations } = useOrgContext();
  useEffect(() => {
    if (pathname === "/roomvexa/pricing") return; // Public pricing page
    if (!isConnected) return; // Supabase not configured — skip
    if (orgLoading) return; // Still loading — wait
    const demoSession = getDemoAuthSession();
    if (demoSession) return; // Demo user — skip (no real org needed)
    if (organizations.length === 0) {
      router.replace("/onboarding");
    }
  }, [isConnected, orgLoading, organizations, pathname, router]);

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleRoleSwitch = (nextRole: GlobalMockRole) => {
    setMockRole(nextRole);
    if (nextRole === "resident") {
      router.push("/roomvexa/resident");
    } else if (nextRole === "super_admin") {
      router.push("/roomvexa/admin");
    }
  };

  const ownerNav: NavItem[] = [
    { id: "dashboard", label: "Dashboard", shortLabel: "Home", href: "/roomvexa/owner", legacyHref: "/roomvexa", icon: LayoutGrid },
    { id: "properties", label: "Properties", shortLabel: "Properties", href: "/roomvexa/owner/properties", legacyHref: "/roomvexa/properties", icon: Building2 },
    { id: "rooms", label: "Rooms & Beds", href: "/roomvexa/owner/rooms", legacyHref: "/roomvexa/rooms", icon: BedDouble },
    { id: "residents", label: "Residents", shortLabel: "Residents", href: "/roomvexa/owner/residents", legacyHref: "/roomvexa/residents", icon: Users },
    { id: "payments", label: "Rent & Payments", shortLabel: "Payments", href: "/roomvexa/owner/payments", legacyHref: "/roomvexa/payments", icon: Wallet },
    { id: "maintenance", label: "Maintenance", href: "/roomvexa/owner/maintenance", legacyHref: "/roomvexa/maintenance", icon: Wrench },
    { id: "staff", label: "Staff", href: "/roomvexa/owner/staff", legacyHref: "/roomvexa/staff", icon: UserCheck },
    { id: "whatsapp", label: "WhatsApp Center", href: "/roomvexa/owner/whatsapp", legacyHref: "/roomvexa/whatsapp", icon: MessageSquare },
    { id: "copilot", label: "AI Copilot", href: "/roomvexa/owner/copilot", legacyHref: "/roomvexa/copilot", icon: Bot },
    { id: "reports", label: "Reports", href: "/roomvexa/owner/reports", legacyHref: "/roomvexa/reports", icon: BarChart3 },
    { id: "notifications", label: "Notifications", href: "/roomvexa/owner/notifications", legacyHref: "/roomvexa/notifications", icon: Bell, badge: unreadCount },
    { id: "settings", label: "Settings", href: "/roomvexa/owner/settings", legacyHref: "/roomvexa/settings", icon: Settings },
    { id: "billing", label: "Subscription & Billing", href: "/roomvexa/pricing", icon: CreditCard },
  ];

  const extraLinks: NavItem[] = [
    { id: "onboarding", label: "Organization Setup", href: "/onboarding", icon: Rocket },
    { id: "auth", label: "Auth Screens", href: "/roomvexa/auth", icon: Lock },
  ];

  const mobileBottomItems = [
    ownerNav[0],
    ownerNav[1],
    ownerNav[3],
    ownerNav[4],
  ];

  const isActive = (item: NavItem) => {
    if (
      pathname === item.href ||
      (item.legacyHref ? pathname === item.legacyHref : false)
    ) {
      return true;
    }
    if (item.id !== "dashboard") {
      if (pathname.startsWith(`${item.href}/`)) return true;
      if (item.legacyHref && pathname.startsWith(`${item.legacyHref}/`)) {
        return true;
      }
    }
    return false;
  };

  const isBottomNavActive = (item: NavItem) =>
    isActive(item) ||
    (item.id === "properties" &&
      (pathname.startsWith("/roomvexa/owner/rooms") ||
        pathname.startsWith("/roomvexa/rooms"))) ||
    (item.id === "residents" &&
      (pathname.startsWith("/roomvexa/owner/residents") ||
        pathname.startsWith("/roomvexa/residents")));

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-30 border-r border-slate-800 bg-slate-900 text-slate-100">
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <Link href="/roomvexa/owner" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8] text-white font-bold text-sm">
              RV
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-white">
                ROOMVEXA
              </span>
              <span className="block text-[10px] font-medium text-[#3B82F6] uppercase tracking-wider">
                Owner Portal
              </span>
            </div>
          </Link>
        </div>

        <nav aria-label="Owner portal navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {ownerNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors",
                  active
                    ? "bg-[#1D4ED8] text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="rounded-full bg-rose-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="pt-3 mt-3 border-t border-slate-800 space-y-0.5">
            {extraLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-slate-800 p-3 space-y-2">
          <div className="rounded-xl bg-slate-800/80 p-2.5 text-[11px] flex items-center justify-between">
            <span className="text-slate-300 font-medium truncate">
              {market.countryName}
            </span>
            <span className="rounded bg-[#1D4ED8]/30 px-1.5 py-0.5 text-[10px] font-semibold text-blue-200">
              {market.currencyCode}
            </span>
          </div>
          <Link
            href="/"
            className="block text-center rounded-lg border border-slate-700 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Back to Demo v1
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
          <div className="flex h-14 sm:h-16 items-center justify-between gap-2 px-2.5 sm:px-6 max-w-7xl mx-auto">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
                aria-label="Open Owner menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <RvSelect
                aria-label="Select property filter"
                value={selectedPropertyId}
                onChange={(e) => setSelectedPropertyId(e.target.value)}
                className="h-9 min-w-0 flex-1 max-w-[165px] sm:max-w-none sm:flex-none sm:w-52 text-xs"
              >
                <option value="all">
                  All {market.terminology.propertyPlural} ({properties.length})
                </option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </RvSelect>
            </div>

            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <RvBadge tone="blue" className="hidden xl:inline-flex">
                MOCK / DEV ONLY
              </RvBadge>

              <RvSelect
                aria-label="Select preview market"
                value={marketCode}
                onChange={(e) =>
                  setMarketCode(e.target.value as GlobalMarketCode)
                }
                className="h-9 w-[74px] sm:w-32 text-xs px-2 sm:px-3"
              >
                <option value="IN">IN (₹)</option>
                <option value="UK">UK (£)</option>
                <option value="AU">AU (A$)</option>
                <option value="AE">AE (AED)</option>
              </RvSelect>

              <Link
                href="/roomvexa/owner/notifications"
                aria-label="Owner notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <RvSelect
                aria-label="Select mock role"
                value={mockRole === "resident" || mockRole === "super_admin" ? "owner" : mockRole}
                onChange={(e) =>
                  handleRoleSwitch(e.target.value as GlobalMockRole)
                }
                className="hidden sm:block h-9 w-32 text-xs"
              >
                <option value="owner">Owner (Dev)</option>
                <option value="admin">Admin (Dev)</option>
                <option value="staff">Staff (Dev)</option>
                <option value="resident">Resident Portal</option>
                <option value="super_admin">Super Admin</option>
              </RvSelect>
            </div>
          </div>
        </header>

        <main className="flex-1 px-3 pt-4 pb-24 sm:px-6 sm:pt-6 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="h-full w-72 bg-slate-900 text-slate-100 p-4 flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-sm font-bold text-white">
                ROOMVEXA • Owner
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close Owner menu"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-3 flex-1 space-y-0.5 overflow-y-auto">
              {[...ownerNav, ...extraLinks].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium",
                      isActive(item)
                        ? "bg-[#1D4ED8] text-white"
                        : "text-slate-200 hover:bg-slate-800"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#3B82F6]" />
                      <span>{item.label}</span>
                    </span>
                  </Link>
                );
              })}
            </nav>
            <div className="mt-3 pt-3 border-t border-slate-800 space-y-2">
              <RvSelect
                aria-label="Mobile switch mock role"
                value={mockRole === "resident" || mockRole === "super_admin" ? "owner" : mockRole}
                onChange={(e) => {
                  setMobileDrawerOpen(false);
                  handleRoleSwitch(e.target.value as GlobalMockRole);
                }}
                className="h-9 bg-slate-800 border-slate-700 text-slate-100 text-xs"
              >
                <option value="owner">Role: Owner (Dev)</option>
                <option value="admin">Role: Admin (Dev)</option>
                <option value="staff">Role: Staff (Dev)</option>
                <option value="resident">Switch → Resident Portal</option>
                <option value="super_admin">Switch → Super Admin</option>
              </RvSelect>
              <Link
                href="/"
                onClick={() => setMobileDrawerOpen(false)}
                className="block text-center rounded-xl border border-slate-700 py-2 text-xs font-medium text-slate-200"
              >
                Back to Demo v1
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Owner mobile navigation"
        className="fixed bottom-0 inset-x-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur-sm lg:hidden pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {mobileBottomItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  isBottomNavActive(item) ? "text-[#1D4ED8]" : "text-[#64748B]"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate max-w-[64px]">
                  {item.shortLabel ?? item.label}
                </span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-slate-500 cursor-pointer"
          >
            <MoreHorizontal className="h-4 w-4" />
            <span>More</span>
          </button>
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
