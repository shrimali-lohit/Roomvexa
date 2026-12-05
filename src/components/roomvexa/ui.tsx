"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GlobalPlanPricing } from "@/types/roomvexa-global";

/* ---------------- Buttons ---------------- */

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export function RvButton({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-[#1D4ED8] text-white hover:bg-[#1E40AF] shadow-xs focus-visible:ring-[#1D4ED8]",
    secondary:
      "bg-[#1E293B] text-white hover:bg-slate-900 shadow-xs focus-visible:ring-[#1E293B]",
    outline:
      "border border-[#E2E8F0] bg-white text-[#1E293B] hover:bg-[#F8FAFC] focus-visible:ring-[#1D4ED8]",
    ghost:
      "bg-transparent text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B]",
    danger:
      "bg-rose-600 text-white hover:bg-rose-700 shadow-xs focus-visible:ring-rose-600",
  };
  const sizes: Record<ButtonSize, string> = {
    sm: "min-h-[38px] sm:min-h-0 sm:h-8 px-3 text-xs rounded-lg gap-1.5",
    md: "min-h-[44px] sm:min-h-0 h-11 sm:h-10 px-4 text-sm rounded-xl gap-2",
    lg: "min-h-[44px] h-11 px-5 text-sm rounded-xl gap-2",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/* ---------------- Inputs & Selects ---------------- */

export function RvInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-base sm:text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 disabled:bg-[#F8FAFC] disabled:text-[#64748B]",
        className
      )}
      {...props}
    />
  );
}

export function RvSelect({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-base sm:text-sm text-[#1E293B] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 disabled:bg-[#F8FAFC] disabled:text-[#64748B]",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

/* ---------------- Cards ---------------- */

export function RvCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-2xl border border-[#E2E8F0] bg-white shadow-2xs",
        className
      )}
    >
      {children}
    </div>
  );
}

export function RvCardHeader({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4",
        className
      )}
    >
      <div className="min-w-0">
        <h3 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
          {title}
        </h3>
        {description && (
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ---------------- Badges ---------------- */

type BadgeTone = "navy" | "blue" | "success" | "warning" | "danger" | "neutral";

export function RvBadge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  const tones: Record<BadgeTone, string> = {
    navy: "bg-[#1E293B] text-white border-[#1E293B]",
    blue: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
    danger: "bg-rose-50 text-rose-700 border-rose-200",
    neutral: "bg-[#F1F5F9] text-[#1E293B] border-[#E2E8F0]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ---------------- Tabs ---------------- */

export function RvTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              isActive
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.2 text-[10px]",
                  isActive
                    ? "bg-[#EFF6FF] text-[#1D4ED8]"
                    : "bg-[#E2E8F0] text-[#64748B]"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Usage Meter ---------------- */

export function RvUsageMeter({
  label,
  used,
  limit,
  unit = "",
}: {
  label: string;
  used: number;
  limit: number;
  unit?: string;
}) {
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const tone =
    pct >= 90 ? "bg-rose-600" : pct >= 75 ? "bg-amber-500" : "bg-[#1D4ED8]";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="text-slate-500">
          {used.toLocaleString()} / {limit.toLocaleString()}
          {unit ? ` ${unit}` : ""} ({pct}%)
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={cn("h-full rounded-full transition-all", tone)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/* ---------------- Pricing Card ---------------- */

export function RvPricingCard({
  plan,
  formattedPrice,
  billingLabel,
  onPreviewSelect,
}: {
  plan: GlobalPlanPricing;
  formattedPrice: string;
  billingLabel: string;
  onPreviewSelect?: () => void;
}) {
  return (
    <RvCard
      className={cn(
        "flex flex-col justify-between p-5 transition-shadow hover:shadow-sm",
        plan.popular && "border-[#1D4ED8] ring-1 ring-[#1D4ED8]/20"
      )}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-base font-bold text-[#1E293B]">{plan.name}</h4>
            <p className="mt-1 text-xs text-[#64748B]">{plan.tagline}</p>
          </div>
          {plan.popular && <RvBadge tone="blue">Popular</RvBadge>}
        </div>
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {formattedPrice}
            </span>
            <span className="text-xs text-[#64748B]">{billingLabel}</span>
          </div>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {plan.propertyLimitLabel} • {plan.unitLimitLabel}
          </p>
        </div>
        <ul className="space-y-2 border-t border-slate-100 pt-3 text-xs text-[#64748B]">
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8] mt-0.5" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-5">
        <RvButton
          type="button"
          variant={plan.popular ? "primary" : "outline"}
          className="w-full"
          onClick={onPreviewSelect}
        >
          Preview {plan.name}
        </RvButton>
      </div>
    </RvCard>
  );
}

/* ---------------- Alerts & States ---------------- */

export function RvAlert({
  tone = "info",
  title,
  description,
}: {
  tone?: "info" | "success" | "warning" | "error";
  title: string;
  description: string;
}) {
  const styles = {
    info: "border-[#BFDBFE] bg-[#EFF6FF] text-[#1E293B]",
    success: "border-emerald-200 bg-emerald-50/70 text-emerald-900",
    warning: "border-amber-200 bg-amber-50/80 text-amber-900",
    error: "border-rose-200 bg-rose-50/80 text-rose-900",
  };
  const Icon =
    tone === "success"
      ? CheckCircle2
      : tone === "warning"
      ? AlertTriangle
      : tone === "error"
      ? AlertCircle
      : Info;

  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs",
        styles[tone]
      )}
    >
      <Icon className="h-4 w-4 shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 opacity-90">{description}</p>
      </div>
    </div>
  );
}

export function RvEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
        <Icon className="h-5 w-5" />
      </div>
      <h4 className="mt-3 text-sm font-semibold text-slate-900">{title}</h4>
      <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function RvLoadingCard() {
  return (
    <RvCard className="p-5 space-y-3 animate-pulse">
      <div className="h-4 w-1/3 rounded bg-slate-200" />
      <div className="h-3 w-2/3 rounded bg-slate-100" />
      <div className="h-16 w-full rounded-xl bg-slate-100" />
    </RvCard>
  );
}

export function RvErrorState({
  title = "Unable to load preview",
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <RvCard className="border-rose-200 p-5">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
          <p className="text-xs text-slate-600">{description}</p>
          {onRetry && (
            <RvButton size="sm" variant="outline" onClick={onRetry}>
              Retry
            </RvButton>
          )}
        </div>
      </div>
    </RvCard>
  );
}

/* ---------------- Modal, Drawer, Confirmation & Toast Visuals ---------------- */

export function RvModal({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white p-5 shadow-xl space-y-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            {description && (
              <p className="mt-0.5 text-xs text-slate-500">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function RvDrawer({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50"
      onClick={onClose}
    >
      <div
        className="h-full w-full max-w-sm bg-white p-5 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function RvConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
}) {
  return (
    <RvModal open={open} onClose={onClose} title={title} description={description}>
      <div className="flex justify-end gap-2 pt-2">
        <RvButton variant="outline" size="sm" onClick={onClose}>
          Cancel
        </RvButton>
        <RvButton
          variant="primary"
          size="sm"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </RvButton>
      </div>
    </RvModal>
  );
}

export function RvToastPreview({
  visible,
  message,
  onDismiss,
}: {
  visible: boolean;
  message: string;
  onDismiss: () => void;
}) {
  if (!visible) return null;
  return (
    <div className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-50 flex items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg">
      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 text-slate-400 hover:text-white cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
