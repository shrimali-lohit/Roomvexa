"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  ChevronRight,
  CreditCard,
  Headphones,
  Home,
  MessageCircle,
  Scale,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Users,
} from "lucide-react";

const SETTINGS_MENU: {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "organization",
    label: "Organization",
    href: "/roomvexa/owner/settings/organization",
    icon: Building2,
  },
  {
    id: "properties",
    label: "Properties",
    href: "/roomvexa/owner/properties",
    icon: Home,
  },
  {
    id: "billing",
    label: "Subscription & Billing",
    href: "/roomvexa/billing",
    icon: CreditCard,
  },
  {
    id: "users",
    label: "Users & Permissions",
    href: "/roomvexa/owner/staff",
    icon: Users,
  },
  {
    id: "whatsapp",
    label: "WhatsApp & Messaging",
    href: "/roomvexa/owner/whatsapp",
    icon: MessageCircle,
  },
  {
    id: "ai",
    label: "AI Assistant",
    href: "/roomvexa/owner/copilot",
    icon: Sparkles,
  },
  {
    id: "preferences",
    label: "Business Preferences",
    href: "/roomvexa/owner/settings/preferences",
    icon: SlidersHorizontal,
  },
  {
    id: "security",
    label: "Security",
    href: "/roomvexa/owner/settings/security",
    icon: Shield,
  },
  {
    id: "legal",
    label: "Legal & Compliance",
    href: "/roomvexa/owner/settings/legal",
    icon: Scale,
  },
  {
    id: "support",
    label: "Help & Support",
    href: "/roomvexa/owner/settings/support",
    icon: Headphones,
  },
];

export default function RoomvexaSettingsPage() {
  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs sm:p-5 space-y-3.5">
        <header>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Settings
          </h1>
        </header>

        <nav
          aria-label="Settings menu"
          className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/90 bg-white"
        >
          {SETTINGS_MENU.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#EFF6FF] active:bg-[#EFF6FF]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className="h-4.5 w-4.5 shrink-0 text-slate-600" />
                  <span className="truncate text-sm font-medium text-slate-900">
                    {item.label}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
