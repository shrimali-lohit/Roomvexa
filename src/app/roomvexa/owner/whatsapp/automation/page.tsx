"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface AutomationRule {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  enabled: boolean;
}

// ─── Default rules ────────────────────────────────────────────────────────────

const DEFAULT_RULES: AutomationRule[] = [
  {
    id: "rent-reminder",
    name: "Rent Reminder",
    description: "3 days before due date",
    icon: Bell,
    iconBg: "bg-[#EFF6FF]",
    iconColor: "text-[#1D4ED8]",
    enabled: true,
  },
  {
    id: "late-rent",
    name: "Late Rent Notification",
    description: "On due date",
    icon: AlertCircle,
    iconBg: "bg-[#EFF6FF]",
    iconColor: "text-[#1D4ED8]",
    enabled: true,
  },
  {
    id: "overdue-followup",
    name: "Overdue Follow-up",
    description: "3 days after due",
    icon: Clock,
    iconBg: "bg-[#EFF6FF]",
    iconColor: "text-[#1D4ED8]",
    enabled: true,
  },
  {
    id: "welcome-message",
    name: "Welcome Message",
    description: "On check-in",
    icon: UserPlus,
    iconBg: "bg-[#EFF6FF]",
    iconColor: "text-[#1D4ED8]",
    enabled: true,
  },
  {
    id: "moveout-reminder",
    name: "Move-out Reminder",
    description: "7 days before move-out",
    icon: Calendar,
    iconBg: "bg-[#EFF6FF]",
    iconColor: "text-[#1D4ED8]",
    enabled: true,
  },
];

// ─── Toggle Switch ────────────────────────────────────────────────────────────

function ToggleSwitch({
  enabled,
  onToggle,
  label,
}: {
  enabled: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 ${
        enabled ? "bg-[#1D4ED8]" : "bg-slate-200"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
          enabled ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AutomationRulesPage() {
  const router = useRouter();
  const [rules, setRules] = useState<AutomationRule[]>(DEFAULT_RULES);
  const [toast, setToast] = useState<string | null>(null);

  const fireToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const toggleRule = (id: string) => {
    setRules((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const next = { ...r, enabled: !r.enabled };
        fireToast(`"${r.name}" ${next.enabled ? "enabled" : "disabled"}`);
        return next;
      })
    );
  };

  const enabledCount = rules.filter((r) => r.enabled).length;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 -mx-3 sm:-mx-6 px-3 sm:px-6 pt-1 pb-3 border-b border-slate-100">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 shrink-0 cursor-pointer"
          aria-label="Back to WhatsApp Center"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base font-bold text-slate-900 leading-tight">
            Automation Rules
          </h1>
          <p className="text-xs text-slate-500">
            {enabledCount} of {rules.length} rules active
          </p>
        </div>
      </div>

      {/* ── Demo banner ── */}
      <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3">
        <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-800 leading-relaxed">
          <strong>Demo Mode:</strong> These automation rules are not connected
          to WhatsApp Business API. Toggles update local state only — no actual
          messages are triggered.
        </p>
      </div>

      {/* ── Rule cards ── */}
      <div className="space-y-2.5">
        {rules.map((rule) => {
          const Icon = rule.icon;
          return (
            <div
              key={rule.id}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs"
            >
              {/* Icon */}
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${rule.iconBg}`}
              >
                <Icon className={`h-5 w-5 ${rule.iconColor}`} />
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 leading-tight">
                  {rule.name}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {rule.description}
                </p>
              </div>

              {/* Toggle */}
              <ToggleSwitch
                enabled={rule.enabled}
                onToggle={() => toggleRule(rule.id)}
                label={`Toggle ${rule.name}`}
              />
            </div>
          );
        })}
      </div>

      {/* ── Summary footer ── */}
      <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[#3B82F6]" />
          <span className="text-xs font-medium text-slate-700">
            {enabledCount} automation{enabledCount !== 1 ? "s" : ""} active
          </span>
        </div>
        <span className="text-xs text-slate-400">Demo only</span>
      </div>

      {/* ── Toast ── */}
      {toast && (
        <div className="fixed bottom-24 right-4 lg:bottom-6 lg:right-6 z-50 flex items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 rounded p-0.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
