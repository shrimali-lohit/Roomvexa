"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  Bot,
  Building2,
  CalendarClock,
  CreditCard,
  Crown,
  Home,
  IndianRupee,
  LogIn,
  Megaphone,
  Menu,
  MessageSquareWarning,
  MoreHorizontal,
  Receipt,
  Search,
  Settings,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { SUBSCRIPTION_PLANS } from "@/config/plans";
import { usePGStore } from "@/context/pg-store";
import {
  filterNotificationsForRole,
  resolveStaffScope,
} from "@/lib/staff-scope";
import { TenantOperationalGuard } from "@/components/auth/tenant-operational-guard";
import { cn } from "@/lib/utils";
import { UserRole } from "@/types/pg";
import { Badge } from "@/components/ui/badge";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    role,
    setRole,
    demoStaffId,
    demoTenantId,
    staff,
    planId,
    properties,
    selectedPropertyId,
    setSelectedPropertyId,
    globalSearch,
    setGlobalSearch,
    tenants,
    payments,
    notifications,
    markAllNotificationsRead,
  } = usePGStore();

  const [searchFocused, setSearchFocused] = useState(false);

  const staffScope = useMemo(
    () =>
      resolveStaffScope({
        role,
        demoStaffId,
        staff,
        properties,
      }),
    [role, demoStaffId, staff, properties]
  );

  useEffect(() => {
    if (!staffScope.isStaff) return;
    if (staffScope.scopedProperties.length === 0) return;
    if (!staffScope.isPropertyAssigned(selectedPropertyId)) {
      setSelectedPropertyId(staffScope.scopedProperties[0].id);
    }
  }, [selectedPropertyId, setSelectedPropertyId, staffScope]);

  const searchableTenants = staffScope.filterByAssignedProperty(
    tenants,
    (t) => t.propertyId
  );
  const searchableProperties = staffScope.scopedProperties;
  const searchablePayments = staffScope.filterByAssignedProperty(
    payments,
    (p) => p.propertyId
  );

  const searchQuery = globalSearch.trim().toLowerCase();
  const searchResults =
    searchQuery.length >= 2
      ? {
          tenants: searchableTenants
            .filter(
              (t) =>
                t.fullName.toLowerCase().includes(searchQuery) ||
                t.phone.toLowerCase().includes(searchQuery) ||
                t.tenantCode.toLowerCase().includes(searchQuery)
            )
            .slice(0, 4),
          properties: searchableProperties
            .filter(
              (p) =>
                p.name.toLowerCase().includes(searchQuery) ||
                p.city.toLowerCase().includes(searchQuery)
            )
            .slice(0, 3),
          payments: searchablePayments
            .filter((p) => p.receiptNo.toLowerCase().includes(searchQuery))
            .slice(0, 3),
        }
      : null;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const activeTenantId =
    tenants.find((t) => t.id === demoTenantId)?.id ?? tenants[0]?.id ?? null;
  const visibleNotifications = useMemo(
    () =>
      filterNotificationsForRole({
        notifications,
        role,
        staffScope,
        activeTenantId,
      }),
    [notifications, role, staffScope, activeTenantId]
  );
  const unreadCount = visibleNotifications.filter((n) => !n.read).length;
  const currentPlan = SUBSCRIPTION_PLANS[planId];

  const primaryNav: NavItem[] =
    role === "tenant"
      ? [
          { label: "My Portal", href: "/", icon: Home },
          { label: "AI Assistant", href: "/assistant", icon: Bot },
          { label: "Notifications", href: "/notifications", icon: Bell, badge: unreadCount },
        ]
      : [
          { label: "Dashboard", href: "/", icon: Home },
          { label: "Properties", href: "/properties", icon: Building2 },
          { label: "Tenants", href: "/tenants", icon: Users },
          { label: "Rent", href: "/rent", icon: CalendarClock },
          { label: "Payments", href: "/payments", icon: IndianRupee },
          { label: "Deposits", href: "/deposits", icon: ShieldCheck },
          ...(role === "owner" ? [{ label: "Expenses", href: "/expenses", icon: Receipt }] : []),
          { label: "Maintenance", href: "/maintenance", icon: Wrench },
          { label: "Complaints", href: "/complaints", icon: MessageSquareWarning },
          { label: "Notices", href: "/notices", icon: Megaphone },
          { label: "Enquiries", href: "/enquiries", icon: UserPlus },
          ...(role === "owner" ? [{ label: "Staff", href: "/staff", icon: UserCheck }] : []),
          ...(role === "owner" ? [{ label: "Reports", href: "/reports", icon: BarChart3 }] : []),
          { label: "AI Assistant", href: "/assistant", icon: Bot },
          ...(role === "owner" ? [{ label: "Pricing & Usage", href: "/pricing", icon: Crown }] : []),
          { label: "Notifications", href: "/notifications", icon: Bell, badge: unreadCount },
          ...(role === "owner" ? [{ label: "Settings", href: "/settings", icon: Settings }] : []),
        ];

  const moreMenuItems: NavItem[] = [
    { label: "Rent", href: "/rent", icon: CalendarClock },
    { label: "Deposits", href: "/deposits", icon: ShieldCheck },
    ...(role === "owner" ? [{ label: "Expenses", href: "/expenses", icon: Receipt }] : []),
    { label: "Maintenance", href: "/maintenance", icon: Wrench },
    { label: "Complaints", href: "/complaints", icon: MessageSquareWarning },
    { label: "Notices", href: "/notices", icon: Megaphone },
    { label: "Enquiries", href: "/enquiries", icon: UserPlus },
    ...(role === "owner" ? [{ label: "Staff", href: "/staff", icon: UserCheck }] : []),
    ...(role === "owner" ? [{ label: "Reports", href: "/reports", icon: BarChart3 }] : []),
    { label: "AI Assistant", href: "/assistant", icon: Bot },
    ...(role === "owner" ? [{ label: "Pricing & Usage", href: "/pricing", icon: Crown }] : []),
    { label: "Notifications", href: "/notifications", icon: Bell, badge: unreadCount },
    ...(role === "owner" ? [{ label: "Settings", href: "/settings", icon: Settings }] : []),
  ];

  const mobileBottomTabs: NavItem[] =
    role === "tenant"
      ? [
          { label: "Home", href: "/", icon: Home },
          { label: "Assistant", href: "/assistant", icon: Bot },
          { label: "Alerts", href: "/notifications", icon: Bell, badge: unreadCount },
        ]
      : [
          { label: "Home", href: "/", icon: Home },
          { label: "Properties", href: "/properties", icon: Building2 },
          { label: "Tenants", href: "/tenants", icon: Users },
          { label: "Rent", href: "/rent", icon: CalendarClock },
          { label: "Payments", href: "/payments", icon: IndianRupee },
        ];

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setProfileMenuOpen(false);
  };

  if (
    pathname === "/website" ||
    pathname === "/about" ||
    pathname === "/solutions" ||
    pathname === "/residential" ||
    pathname === "/pg-hostel" ||
    pathname === "/student-accommodation" ||
    pathname === "/vacation-rental" ||
    pathname === "/commercial" ||
    pathname === "/features" ||
    pathname === "/plans" ||
    pathname === "/integrations" ||
    pathname === "/resources" ||
    pathname === "/contact" ||
    pathname === "/help-centre" ||
    pathname === "/create-account" ||
    pathname === "/sign-in" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/verify-email" ||
    pathname === "/verify-phone" ||
    pathname === "/workspace-setup" ||
    pathname === "/workspace-ready" ||
    pathname === "/account-settings" ||
    pathname === "/accept-invite" ||
    pathname === "/onboarding" ||
    pathname.startsWith("/roomvexa")
  ) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#E2E8F0] bg-white z-30">
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8] text-white font-bold shadow-xs">
              PG
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-[#1E293B]">
                PG Manager
              </span>
              <span className="block text-[10px] font-medium text-[#1D4ED8] uppercase tracking-wider">
                Demo • {currentPlan.name}
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#EFF6FF] text-[#1D4ED8]"
                    : "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B]"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      active ? "text-[#1D4ED8]" : "text-[#94A3B8]"
                    )}
                  />
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {role === "owner" && (
          <div className="border-t border-slate-100 p-3">
            <Link
              href="/pricing"
              className="block rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 hover:bg-blue-100/70 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1E293B]">
                  {currentPlan.name} Plan
                </span>
                <Badge variant="emerald" className="text-[10px]">
                  ₹{currentPlan.priceMonthlyINR}/mo
                </Badge>
              </div>
              <p className="mt-1 text-[11px] text-[#1D4ED8]">
                {properties.length}/{currentPlan.maxProperties} properties used
              </p>
            </Link>
          </div>
        )}
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white/95 px-3 sm:px-6 backdrop-blur-sm">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-xl p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D4ED8] text-white text-xs font-bold">
                PG
              </div>
            </Link>

            {role !== "tenant" && (
              <div className="min-w-0 max-w-[175px] sm:max-w-xs flex items-center">
                {staffScope.isStaff ? (
                  staffScope.scopedProperties.length === 0 ? (
                    <span className="inline-flex h-9 items-center rounded-xl border border-amber-200 bg-amber-50 px-2.5 text-xs font-medium text-amber-800 whitespace-nowrap truncate">
                      No assigned properties
                    </span>
                  ) : (
                    <select
                      aria-label="Select property"
                      value={
                        staffScope.isPropertyAssigned(selectedPropertyId)
                          ? selectedPropertyId
                          : staffScope.scopedProperties[0].id
                      }
                      onChange={(e) => {
                        if (staffScope.isPropertyAssigned(e.target.value)) {
                          setSelectedPropertyId(e.target.value);
                        }
                      }}
                      className="h-9 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0 text-xs sm:text-sm font-medium leading-tight whitespace-nowrap truncate text-[#1E293B] focus:border-[#1D4ED8] focus:outline-none"
                    >
                      {staffScope.scopedProperties.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.city})
                        </option>
                      ))}
                    </select>
                  )
                ) : (
                  <select
                    aria-label="Select property"
                    value={selectedPropertyId}
                    onChange={(e) => setSelectedPropertyId(e.target.value)}
                    className="h-9 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0 text-xs sm:text-sm font-medium leading-tight whitespace-nowrap truncate text-[#1E293B] focus:border-[#1D4ED8] focus:outline-none"
                  >
                    <option value="all">All Properties ({properties.length})</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.city})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <Badge variant="warning" className="hidden sm:inline-flex text-[10px]">
              DEMO
            </Badge>
          </div>

          {/* Search Bar (Desktop & Tablet) */}
          {role !== "tenant" && (
            <div className="hidden md:flex flex-1 max-w-sm mx-2 relative">
              <div className="relative w-full">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  aria-label="Global search"
                  value={globalSearch}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search tenants, properties, receipts..."
                  className="h-9 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 text-sm placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
              </div>

              {searchFocused && searchResults && (
                <div className="absolute left-0 right-0 top-11 z-40 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xl text-xs space-y-2 max-h-80 overflow-y-auto">
                  {searchResults.tenants.length === 0 &&
                  searchResults.properties.length === 0 &&
                  searchResults.payments.length === 0 ? (
                    <p className="px-2 py-3 text-center text-slate-500">
                      No matches for &ldquo;{globalSearch}&rdquo;
                    </p>
                  ) : (
                    <>
                      {searchResults.tenants.map((t) => (
                        <Link
                          key={t.id}
                          href={`/tenants/${t.id}`}
                          onClick={() => setSearchFocused(false)}
                          className="flex items-center justify-between rounded-xl px-2.5 py-2 hover:bg-[#EFF6FF]"
                        >
                          <span className="font-medium text-slate-900">
                            {t.fullName}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Tenant • {t.tenantCode}
                          </span>
                        </Link>
                      ))}
                      {searchResults.properties.map((p) => (
                        <Link
                          key={p.id}
                          href={`/properties/${p.id}`}
                          onClick={() => setSearchFocused(false)}
                          className="flex items-center justify-between rounded-xl px-2.5 py-2 hover:bg-[#EFF6FF]"
                        >
                          <span className="font-medium text-slate-900">
                            {p.name}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Property • {p.city}
                          </span>
                        </Link>
                      ))}
                      {searchResults.payments.map((p) => (
                        <Link
                          key={p.id}
                          href={`/payments/${p.id}`}
                          onClick={() => setSearchFocused(false)}
                          className="flex items-center justify-between rounded-xl px-2.5 py-2 hover:bg-[#EFF6FF]"
                        >
                          <span className="font-medium text-slate-900">
                            {p.receiptNo}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Receipt • ₹{p.amount.toLocaleString("en-IN")}
                          </span>
                        </Link>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifDropdownOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white shadow-xl z-40 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <span className="text-xs font-semibold text-slate-900">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {visibleNotifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-slate-500">
                        No notifications for your current scope.
                      </p>
                    ) : (
                      visibleNotifications.slice(0, 5).map((n) => (
                        <div
                          key={n.id}
                          className={cn(
                            "px-4 py-3 text-xs",
                            !n.read && "bg-[#EFF6FF]"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-900">
                              {n.title}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {n.timestamp}
                            </span>
                          </div>
                          <p className="mt-0.5 text-slate-600 line-clamp-2">
                            {n.description}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                  <Link
                    href="/notifications"
                    onClick={() => setNotifDropdownOpen(false)}
                    className="block border-t border-slate-100 bg-slate-50 py-2.5 text-center text-xs font-medium text-[#1D4ED8] hover:bg-slate-100"
                  >
                    View all notifications
                  </Link>
                </div>
              )}
            </div>

            {/* Profile & Demo Role Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNotifDropdownOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1D4ED8] text-[11px] font-bold text-white">
                  {role === "owner" ? "OW" : role === "staff" ? "ST" : "TN"}
                </div>
                <span className="hidden sm:inline capitalize">{role}</span>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl z-40 space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Demo Role Switcher
                    </p>
                    <p className="text-[11px] text-slate-500">
                      UI preview only (server auth in Phase 2)
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["owner", "staff", "tenant"] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleRoleChange(r)}
                        className={cn(
                          "rounded-lg px-2 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer",
                          role === r
                            ? "bg-[#1D4ED8] text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-slate-100 pt-2 space-y-1">
                    {role === "owner" && (
                      <>
                        <Link
                          href="/pricing"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
                        >
                          <span className="flex items-center gap-2">
                            <CreditCard className="h-3.5 w-3.5 text-[#1D4ED8]" />
                            Plan: {currentPlan.name}
                          </span>
                          <span className="text-[11px] text-[#1D4ED8] font-medium">
                            Manage
                          </span>
                        </Link>
                        <Link
                          href="/settings"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-slate-500" />
                          Settings & Security
                        </Link>
                      </>
                    )}
                    <Link
                      href="/login"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-[#1D4ED8] hover:bg-[#EFF6FF]"
                    >
                      <LogIn className="h-3.5 w-3.5 text-[#1D4ED8]" />
                      Account Login / Switch Portal
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-3 pt-3 pb-24 sm:px-6 sm:pt-6 sm:pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          <TenantOperationalGuard pathname={pathname}>
            {children}
          </TenantOperationalGuard>
        </main>
      </div>

      {/* Mobile Hamburger Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="h-full w-72 bg-white p-4 shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D4ED8] text-white text-xs font-bold">
                  PG
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">PG Manager</p>
                  <p className="text-[10px] text-slate-500">
                    Manage your PG from one phone
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-3 flex-1 overflow-y-auto space-y-1">
              {primaryNav.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[#EFF6FF] text-[#1D4ED8]"
                        : "text-slate-700 hover:bg-slate-100"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-sm lg:hidden">
        <div className="flex h-16 items-center justify-around px-1">
          {mobileBottomTabs.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium min-w-[60px]",
                  active ? "text-[#1D4ED8]" : "text-[#64748B]"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "text-[#1D4ED8]")} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute right-2.5 top-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </Link>
            );
          })}

          {role !== "tenant" && (
            <button
              type="button"
              onClick={() => setMoreSheetOpen(true)}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium min-w-[60px] cursor-pointer",
                moreSheetOpen ? "text-[#1D4ED8]" : "text-[#64748B]"
              )}
            >
              <MoreHorizontal className="h-5 w-5" />
              <span>More</span>
            </button>
          )}
        </div>
      </nav>

      {/* Mobile "More" Bottom Sheet */}
      {moreSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-900/50 lg:hidden"
          onClick={() => setMoreSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white p-5 pb-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                More Modules
              </h3>
              <button
                type="button"
                onClick={() => setMoreSheetOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                aria-label="Close more menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {moreMenuItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreSheetOpen(false)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-center text-xs font-medium",
                      active
                        ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]"
                        : "border-slate-100 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    )}
                  >
                    <Icon className="h-5 w-5 text-[#1D4ED8]" />
                    <span className="leading-tight">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
