"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronLeft, ChevronRight, Rocket } from "lucide-react";
import { GLOBAL_MARKET_PROFILES } from "@/config/roomvexa-markets";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import type { GlobalMarketCode } from "@/types/roomvexa-global";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvInput,
  RvSelect,
} from "@/components/roomvexa/ui";

const STEPS = [
  "Business Setup",
  "Add First Property",
  "Rooms & Beds",
  "Review",
  "Completion",
];

export default function RoomvexaOnboardingPage() {
  const { marketCode, setMarketCode, market, showToast } = useRoomvexa();
  const [step, setStep] = useState(0);

  const [orgName, setOrgName] = useState("Apex Shared Living");
  const [businessType, setBusinessType] = useState(market.businessTypes[0]);
  const [propName, setPropName] = useState("Central Residency");
  const [address, setAddress] = useState("100 High Street");
  const [city, setCity] = useState("London");
  const [postalCode, setPostalCode] = useState("SW1A 1AA");
  const [roomCount, setRoomCount] = useState("8");
  const [bedsPerRoom, setBedsPerRoom] = useState("2");
  const [roomType, setRoomType] = useState("Twin Share");

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Global Property Onboarding Wizard
          </h1>
          <p className="text-xs text-slate-500">
            Market-aware 5-step setup ({market.countryName} • {market.currencyCode})
          </p>
        </div>
        <RvBadge tone="blue">
          Step {step + 1} of {STEPS.length}
        </RvBadge>
      </div>

      {/* Progress Bar */}
      <div className="grid grid-cols-5 gap-2">
        {STEPS.map((label, idx) => (
          <div key={label} className="space-y-1.5">
            <div
              className={`h-2 rounded-full transition-colors ${
                idx <= step ? "bg-[#1D4ED8]" : "bg-slate-200"
              }`}
            />
            <p className="text-[11px] font-medium text-slate-600 truncate">
              {idx + 1}. {label}
            </p>
          </div>
        ))}
      </div>

      <RvCard className="p-6 space-y-5">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Step 1: Business Setup
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Operating Country
                </label>
                <RvSelect
                  value={marketCode}
                  onChange={(e) => {
                    const code = e.target.value as GlobalMarketCode;
                    setMarketCode(code);
                    setBusinessType(GLOBAL_MARKET_PROFILES[code].businessTypes[0]);
                  }}
                >
                  <option value="IN">India (INR)</option>
                  <option value="UK">United Kingdom (GBP)</option>
                  <option value="AU">Australia (AUD)</option>
                  <option value="AE">UAE (AED)</option>
                </RvSelect>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Accommodation Type
                </label>
                <RvSelect
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                >
                  {market.businessTypes.map((bt) => (
                    <option key={bt} value={bt}>
                      {bt}
                    </option>
                  ))}
                </RvSelect>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Organization Name
              </label>
              <RvInput
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Step 2: Add First {market.terminology.propertySingular}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <RvInput
                placeholder={`${market.terminology.propertySingular} Name`}
                value={propName}
                onChange={(e) => setPropName(e.target.value)}
              />
              <RvInput
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <RvInput
                placeholder="Street Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <RvInput
                placeholder={market.postalCodeLabel}
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Step 3: {market.terminology.unitSingular}s &amp;{" "}
              {market.terminology.spaceSingular}s
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Number of Rooms
                </label>
                <RvInput
                  type="number"
                  min={1}
                  value={roomCount}
                  onChange={(e) => setRoomCount(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Beds per Room
                </label>
                <RvInput
                  type="number"
                  min={1}
                  value={bedsPerRoom}
                  onChange={(e) => setBedsPerRoom(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Room Type
                </label>
                <RvSelect
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                >
                  <option value="Single Studio">Single Studio</option>
                  <option value="Twin Share">Twin Share</option>
                  <option value="Triple Share">Triple Share</option>
                </RvSelect>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Total capacity preview:{" "}
              <strong>{Number(roomCount || 0) * Number(bedsPerRoom || 0)}</strong>{" "}
              {market.terminology.spaceSingular.toLowerCase()}s
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3 text-xs">
            <h2 className="text-base font-bold text-slate-900">
              Step 4: Review Setup
            </h2>
            <div className="grid gap-3 sm:grid-cols-3 rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-slate-500">Organization</p>
                <p className="font-semibold text-slate-900">{orgName}</p>
                <p className="text-slate-500">
                  {market.countryName} ({market.currencyCode})
                </p>
              </div>
              <div>
                <p className="text-slate-500">
                  {market.terminology.propertySingular}
                </p>
                <p className="font-semibold text-slate-900">{propName}</p>
                <p className="text-slate-500">
                  {city} • {postalCode}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Inventory</p>
                <p className="font-semibold text-slate-900">
                  {roomCount} {roomType} rooms
                </p>
                <p className="text-slate-500">
                  {Number(roomCount) * Number(bedsPerRoom)} total spaces
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="py-6 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Workspace Ready!
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {orgName} is configured for {market.countryName} ({market.currencyCode})
              in this mock prototype.
            </p>
            <div className="pt-2">
              <Link href="/roomvexa">
                <RvButton>
                  <Rocket className="h-4 w-4" />
                  Go to Dashboard
                </RvButton>
              </Link>
            </div>
          </div>
        )}

        {step < 4 && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <RvButton
              variant="outline"
              size="sm"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </RvButton>
            <RvButton
              size="sm"
              onClick={() => {
                if (step === 3) showToast("Onboarding completed (Mock)");
                setStep((s) => Math.min(4, s + 1));
              }}
            >
              {step === 3 ? "Complete Setup" : "Next"}
              <ChevronRight className="h-4 w-4" />
            </RvButton>
          </div>
        )}
      </RvCard>
    </div>
  );
}
