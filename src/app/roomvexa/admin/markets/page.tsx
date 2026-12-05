"use client";

import React, { useState } from "react";
import { Globe, RotateCcw } from "lucide-react";
import { useSuperAdmin } from "@/components/roomvexa/admin-mock-context";
import type { AdminMarketConfig } from "@/lib/roomvexa-admin-mock";
import type { GlobalMarketCode } from "@/types/roomvexa-global";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvConfirmDialog,
  RvDrawer,
  RvInput,
} from "@/components/roomvexa/ui";

export default function AdminMarketsPage() {
  const {
    markets,
    toggleMarketEnabled,
    updateMarketConfig,
    resetMarketsDefault,
  } = useSuperAdmin();
  const [editing, setEditing] = useState<AdminMarketConfig | null>(null);
  const [disableTarget, setDisableTarget] = useState<GlobalMarketCode | null>(
    null
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Global Markets Configuration
          </h1>
          <p className="text-xs text-slate-500">
            Demo/mock market profiles for IN, UK, AU &amp; AE
          </p>
        </div>
        <RvButton size="sm" variant="outline" onClick={resetMarketsDefault}>
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Mock Defaults
        </RvButton>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {markets.map((m) => (
          <RvCard key={m.code} className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                  <Globe className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {m.country} ({m.code})
                  </h3>
                  <p className="text-xs text-slate-500">
                    {m.currency} ({m.symbol}) • {m.locale} • {m.timezone}
                  </p>
                </div>
              </div>
              <RvBadge tone={m.enabled ? "success" : "danger"}>
                {m.enabled ? "Enabled" : "Disabled"}
              </RvBadge>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
              <div>
                <p className="text-slate-500">Phone Format</p>
                <p className="font-medium text-slate-900">{m.phoneFormat}</p>
              </div>
              <div>
                <p className="text-slate-500">Postal Format</p>
                <p className="font-medium text-slate-900">{m.postalFormat}</p>
              </div>
              <div>
                <p className="text-slate-500">Rent Frequencies</p>
                <p className="font-medium text-slate-900">
                  {m.rentFrequencies.join(", ")}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Regional Pricing</p>
                <p className="font-medium text-slate-900">
                  {m.symbol}
                  {m.starterMonthlyPrice} / {m.symbol}
                  {m.growthMonthlyPrice} / {m.symbol}
                  {m.aiProMonthlyPrice}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <RvButton
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => setEditing({ ...m })}
              >
                Edit Config
              </RvButton>
              <RvButton
                size="sm"
                variant={m.enabled ? "danger" : "primary"}
                className="flex-1"
                onClick={() => {
                  if (m.enabled) {
                    setDisableTarget(m.code);
                  } else {
                    toggleMarketEnabled(m.code);
                  }
                }}
              >
                {m.enabled ? "Disable" : "Enable"}
              </RvButton>
            </div>
          </RvCard>
        ))}
      </div>

      <RvDrawer
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing ? `Edit ${editing.country} (${editing.code})` : ""}
      >
        {editing && (
          <form
            className="space-y-3 text-xs"
            onSubmit={(e) => {
              e.preventDefault();
              updateMarketConfig(editing);
              setEditing(null);
            }}
          >
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Default Timezone
              </label>
              <RvInput
                value={editing.timezone}
                onChange={(e) =>
                  setEditing({ ...editing, timezone: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Locale
              </label>
              <RvInput
                value={editing.locale}
                onChange={(e) =>
                  setEditing({ ...editing, locale: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Starter
                </label>
                <RvInput
                  type="number"
                  value={editing.starterMonthlyPrice}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      starterMonthlyPrice: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Growth
                </label>
                <RvInput
                  type="number"
                  value={editing.growthMonthlyPrice}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      growthMonthlyPrice: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  AI Pro
                </label>
                <RvInput
                  type="number"
                  value={editing.aiProMonthlyPrice}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      aiProMonthlyPrice: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3">
              <RvButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditing(null)}
              >
                Cancel
              </RvButton>
              <RvButton type="submit" size="sm">
                Save Mock Changes
              </RvButton>
            </div>
          </form>
        )}
      </RvDrawer>

      <RvConfirmDialog
        open={disableTarget !== null}
        onClose={() => setDisableTarget(null)}
        onConfirm={() => {
          if (disableTarget) toggleMarketEnabled(disableTarget);
        }}
        title="Disable Market (Mock)?"
        description="Demo action only — existing customers are unaffected."
        confirmLabel="Disable Market"
      />
    </div>
  );
}
