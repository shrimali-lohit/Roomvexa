"use client";

import { CheckCircle2, AlertTriangle, Info, X, XCircle } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { cn } from "@/lib/utils";

export function ToastContainer() {
  const { toasts, dismissToast } = usePGStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 lg:bottom-5">
      {toasts.map((toast) => {
        const Icon =
          toast.variant === "success"
            ? CheckCircle2
            : toast.variant === "warning"
            ? AlertTriangle
            : toast.variant === "error"
            ? XCircle
            : Info;

        return (
          <div
            key={toast.id}
            className={cn(
              "flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lg",
              toast.variant === "success" && "border-emerald-200",
              toast.variant === "warning" && "border-amber-200",
              toast.variant === "error" && "border-red-200",
              (!toast.variant || toast.variant === "info") && "border-slate-200"
            )}
          >
            <Icon
              className={cn(
                "mt-0.5 h-4 w-4 shrink-0",
                toast.variant === "success" && "text-emerald-600",
                toast.variant === "warning" && "text-amber-600",
                toast.variant === "error" && "text-red-600",
                (!toast.variant || toast.variant === "info") && "text-slate-600"
              )}
            />
            <div className="flex-1 text-xs">
              <p className="font-semibold text-slate-900">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-slate-600">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
