"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BedDouble,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useOrgContext } from "@/context/org-context";
import { usePGStore } from "@/context/pg-store";
import {
  getDemoAuthSession,
  getDemoOnboardingOrg,
  isDemoAuthAllowed,
  setDemoOnboardingOrg,
} from "@/lib/demo-auth";
import {
  formatCreateOrgError,
  generateOrgSlug,
  validateOrgName,
  validateOrgSlug,
} from "@/lib/org-onboarding";
import { createClient } from "@/lib/supabase/client";
import type { Organization } from "@/types/org";
import { RvBadge, RvButton } from "@/components/roomvexa/ui";
import { cn } from "@/lib/utils";

interface AuthGateState {
  checked: boolean;
  authenticated: boolean;
  isDemo: boolean;
  userEmail: string | null;
  authError: string | null;
}

const COUNTRY_OPTIONS = [
  { value: "IN", label: "🇮🇳 India" },
  { value: "UK", label: "🇬🇧 United Kingdom" },
  { value: "AU", label: "🇦🇺 Australia" },
  { value: "AE", label: "🇦🇪 United Arab Emirates" },
];

const ACCOMMODATION_TYPES = [
  "PG / Hostel",
  "Co-living",
  "Student Housing",
  "Shared Apartment",
];

type OnboardingStep = 1 | 2 | 3 | 4;

export default function OrganizationOnboardingPage() {
  const router = useRouter();
  const {
    service,
    organizations,
    loading: orgLoading,
    refreshOrgContext,
  } = useOrgContext();
  const { pushToast, setRole } = usePGStore();

  const [authState, setAuthState] = useState<AuthGateState>({
    checked: false,
    authenticated: false,
    isDemo: false,
    userEmail: null,
    authError: null,
  });

  const [step, setStep] = useState<OnboardingStep>(1);

  // Step 1 — Set up your business
  const [country, setCountry] = useState("IN");
  const [accommodationType, setAccommodationType] = useState("PG / Hostel");
  const [name, setName] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  // Step 2 — Add first property
  const [propertyName, setPropertyName] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [propertyCity, setPropertyCity] = useState("");
  const [propertyPin, setPropertyPin] = useState("");
  const [propertyError, setPropertyError] = useState<string | null>(null);

  // Step 3 — Set up rooms & beds
  const [roomCount, setRoomCount] = useState(10);
  const [bedsPerRoom, setBedsPerRoom] = useState(3);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdOrg, setCreatedOrg] = useState<Organization | null>(null);
  const [demoOrgName, setDemoOrgName] = useState<string | null>(null);

  const submitLockRef = useRef(false);

  const verifySession = useCallback(async (): Promise<AuthGateState> => {
    const demoSession = getDemoAuthSession();
    if (isDemoAuthAllowed() && demoSession) {
      return {
        checked: true,
        authenticated: true,
        isDemo: true,
        userEmail: demoSession.email,
        authError: null,
      };
    }

    try {
      const supabase = createClient();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        return {
          checked: true,
          authenticated: false,
          isDemo: false,
          userEmail: null,
          authError: null,
        };
      }

      return {
        checked: true,
        authenticated: true,
        isDemo: false,
        userEmail: user.email ?? null,
        authError: null,
      };
    } catch {
      return {
        checked: true,
        authenticated: false,
        isDemo: false,
        userEmail: null,
        authError:
          "Unable to verify your session right now. Please check your connection and retry.",
      };
    }
  }, []);

  const checkAuth = useCallback(async () => {
    const nextState = await verifySession();
    setAuthState(nextState);
    if (!nextState.authenticated && !nextState.authError) {
      router.replace("/login?next=/onboarding&role=owner");
    }
  }, [router, verifySession]);

  useEffect(() => {
    let active = true;
    void verifySession().then((nextState) => {
      if (!active) return;
      setAuthState(nextState);
      if (!nextState.authenticated && !nextState.authError) {
        router.replace("/login?next=/onboarding&role=owner");
      }
    });
    return () => {
      active = false;
    };
  }, [router, verifySession]);

  const nameError =
    nameTouched || submitAttempted ? validateOrgName(name) : null;

  const handleBusinessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || submitting) return;

    setSubmitAttempted(true);
    setNameTouched(true);
    setSubmitError(null);

    const trimmedName = name.trim();
    const nErr = validateOrgName(trimmedName);
    if (nErr) return;

    const generatedSlug = generateOrgSlug(trimmedName);
    const sErr = validateOrgSlug(generatedSlug);
    if (sErr) {
      setSubmitError(sErr);
      return;
    }

    // Local Demo Mode — isolated from Supabase
    if (authState.isDemo && isDemoAuthAllowed()) {
      setDemoOnboardingOrg({
        country,
        accommodationType,
        name: trimmedName,
        slug: generatedSlug,
      });
      setDemoOrgName(trimmedName);
      setRole("owner");
      setStep(2);
      return;
    }

    // If org already exists in Supabase from an earlier step, advance cleanly
    if (createdOrg) {
      setStep(2);
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setSubmitError(
          "Your session has expired. Redirecting you to sign in..."
        );
        router.replace("/login?next=/onboarding&role=owner");
        return;
      }

      const result = await service.createOrganization(
        trimmedName,
        generatedSlug
      );

      if (!result.ok) {
        setSubmitError(formatCreateOrgError(result.code, result.error));
        return;
      }

      await refreshOrgContext(result.data.id);
      setRole("owner");
      setCreatedOrg(result.data);
      pushToast({
        title: "Workspace created",
        description: `${result.data.name} is ready.`,
        variant: "success",
      });
      setStep(2);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setSubmitError(formatCreateOrgError("UNEXPECTED_ERROR", msg));
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  const handlePropertySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPropertyError(null);
    if (!propertyName.trim()) {
      setPropertyError("Please enter your property name.");
      return;
    }
    if (!propertyAddress.trim()) {
      setPropertyError("Please enter your property address.");
      return;
    }
    const trimmedPin = propertyPin.trim();
    if (trimmedPin && country === "IN" && !/^\d{6}$/.test(trimmedPin)) {
      setPropertyError("Please enter a valid 6-digit PIN code.");
      return;
    }
    if (authState.isDemo && isDemoAuthAllowed()) {
      const existing = getDemoOnboardingOrg();
      if (existing) {
        setDemoOnboardingOrg({
          ...existing,
          propertyName: propertyName.trim(),
          propertyAddress: propertyAddress.trim(),
          propertyCity: propertyCity.trim(),
          propertyPin: trimmedPin,
        });
      }
    }
    setStep(3);
  };

  const handleRoomsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authState.isDemo && isDemoAuthAllowed()) {
      const existing = getDemoOnboardingOrg();
      if (existing) {
        setDemoOnboardingOrg({
          ...existing,
          roomCount,
          bedsPerRoom,
        });
      }
    }
    setStep(4);
  };

  const handleContinueToDashboard = () => {
    setRole("owner");
    router.push("/roomvexa/owner");
  };

  const existingOrg = organizations[0] ?? null;
  const displayOrgName =
    createdOrg?.name ?? demoOrgName ?? existingOrg?.name ?? name.trim();

  // Loading / redirecting gate
  if (!authState.checked || (authState.authenticated && !authState.isDemo && orgLoading)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-[380px] rounded-3xl border border-slate-200/80 bg-white px-6 py-10 text-center shadow-xs space-y-3">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-slate-900">
            Preparing your workspace setup...
          </p>
          <p className="text-xs text-slate-500">
            Verifying your account and organization status
          </p>
        </div>
      </div>
    );
  }

  // Unauthenticated / network auth check error
  if (!authState.authenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-[380px] rounded-3xl border border-slate-200/80 bg-white px-6 py-8 text-center shadow-xs space-y-4">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          {authState.authError ? (
            <>
              <h1 className="text-lg font-bold text-slate-900">
                Connection issue
              </h1>
              <p className="text-xs text-slate-600">{authState.authError}</p>
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void checkAuth()}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry
                </button>
                <Link
                  href="/login?next=/onboarding&role=owner"
                  className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Go to Sign In
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-lg font-bold text-slate-900">
                Sign in required
              </h1>
              <p className="text-xs text-slate-600">
                Redirecting you to sign in before setting up your workspace...
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4 py-6">
      <div className="w-full max-w-[360px] rounded-[20px] border border-[#E2E8F0] bg-white px-5 py-6 shadow-sm sm:px-6">
        {/* Top Row: Back Arrow + Optional Local Demo Indicator */}
        <div className="flex items-center justify-between gap-2">
          {step > 1 && step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s > 1 ? ((s - 1) as OnboardingStep) : 1))}
              aria-label="Back"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : (
            <Link
              href="/login?next=/onboarding&role=owner"
              aria-label="Back"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
          )}

          {authState.isDemo && (
            <span className="inline-flex items-center rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#1D4ED8]">
              LOCAL DEMO MODE
            </span>
          )}
        </div>

        {/* STEP 1: Set up your business (Exact Screenshot Reference) */}
        {step === 1 && (
          <form
            onSubmit={handleBusinessSubmit}
            noValidate
            className="mt-1 space-y-4"
          >
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                <Building2 className="h-6 w-6" />
              </div>
              <h1 className="mt-3 text-lg font-bold tracking-tight text-slate-900">
                Set up your business
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Tell us about your operation
              </p>
            </div>

            {existingOrg && !createdOrg && (
              <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-xs text-[#1E293B] flex items-center justify-between gap-2">
                <span className="truncate">
                  Active org: <strong>{existingOrg.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleContinueToDashboard}
                  className="shrink-0 font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Open
                </button>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor="operating-country"
                  className="block text-xs font-medium text-slate-600"
                >
                  Operating country
                </label>
                <div className="relative">
                  <select
                    id="operating-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    disabled={submitting}
                    className="h-10.5 w-full appearance-none rounded-xl border border-slate-200/90 bg-white pl-3 pr-9 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50"
                  >
                    {COUNTRY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="accommodation-type"
                  className="block text-xs font-medium text-slate-600"
                >
                  Accommodation type
                </label>
                <div className="relative">
                  <select
                    id="accommodation-type"
                    value={accommodationType}
                    onChange={(e) => setAccommodationType(e.target.value)}
                    disabled={submitting}
                    className="h-10.5 w-full appearance-none rounded-xl border border-slate-200/90 bg-white pl-3 pr-9 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50"
                  >
                    {ACCOMMODATION_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="org-name"
                  className="block text-xs font-medium text-slate-600"
                >
                  Organization name
                </label>
                <input
                  id="org-name"
                  name="organizationName"
                  type="text"
                  autoComplete="organization"
                  maxLength={120}
                  placeholder="Sunrise Living PG"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setSubmitError(null);
                  }}
                  onBlur={() => setNameTouched(true)}
                  disabled={submitting}
                  aria-invalid={Boolean(nameError)}
                  className={cn(
                    "h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50",
                    nameError && "border-red-400 focus:border-red-500"
                  )}
                />
                {nameError && (
                  <p className="text-[11px] text-red-600">{nameError}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Workspace...
                </>
              ) : (
                "Continue"
              )}
            </button>
          </form>
        )}

        {/* STEP 2: Add First Property */}
        {step === 2 && (
          <form
            onSubmit={handlePropertySubmit}
            noValidate
            className="mt-1 space-y-4"
          >
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                <Building2 className="h-6 w-6" />
              </div>
              <h1 className="mt-3 text-lg font-bold tracking-tight text-slate-900">
                Add your first property
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Create the main property details
              </p>
            </div>

            {propertyError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {propertyError}
              </div>
            )}

            <div className="space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor="property-name"
                  className="block text-xs font-medium text-slate-600"
                >
                  Property name <span className="text-slate-700">*</span>
                </label>
                <input
                  id="property-name"
                  type="text"
                  placeholder="Sunrise Living"
                  value={propertyName}
                  onChange={(e) => {
                    setPropertyName(e.target.value);
                    setPropertyError(null);
                  }}
                  className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="property-address"
                  className="block text-xs font-medium text-slate-600"
                >
                  Address <span className="text-slate-700">*</span>
                </label>
                <textarea
                  id="property-address"
                  rows={2}
                  placeholder="Indiranagar, Bengaluru, Karnataka"
                  value={propertyAddress}
                  onChange={(e) => {
                    setPropertyAddress(e.target.value);
                    setPropertyError(null);
                  }}
                  className="w-full resize-none rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              <div className="grid grid-cols-[1.35fr_1fr] gap-2.5">
                <div className="min-w-0 space-y-1">
                  <label
                    htmlFor="property-city"
                    className="block text-xs font-medium text-slate-600"
                  >
                    City
                  </label>
                  <input
                    id="property-city"
                    type="text"
                    placeholder="Bengaluru"
                    value={propertyCity}
                    onChange={(e) => setPropertyCity(e.target.value)}
                    className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <label
                    htmlFor="property-pin"
                    className="block text-xs font-medium text-slate-600"
                  >
                    PIN Code
                  </label>
                  <input
                    id="property-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="560038"
                    value={propertyPin}
                    onChange={(e) => {
                      setPropertyPin(e.target.value.replace(/\D/g, "").slice(0, 6));
                      setPropertyError(null);
                    }}
                    className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] cursor-pointer"
            >
              Start Setup
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* STEP 3: Set up rooms and beds */}
        {step === 3 && (
          <form onSubmit={handleRoomsSubmit} className="mt-1 space-y-4">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                <BedDouble className="h-6 w-6" />
              </div>
              <h1 className="mt-3 text-lg font-bold tracking-tight text-slate-900">
                Setup rooms and beds
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Add rooms and beds for your property
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  How many rooms?
                </label>
                <div className="grid grid-cols-[1fr_1.35fr_1fr] items-center h-11 rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                  <button
                    type="button"
                    aria-label="Decrease rooms"
                    onClick={() => setRoomCount((r) => Math.max(1, r - 1))}
                    disabled={roomCount <= 1}
                    className="flex h-full items-center justify-center border-r border-slate-200/80 text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span
                    aria-label="Number of rooms"
                    className="text-center text-base font-bold text-slate-900"
                  >
                    {roomCount}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase rooms"
                    onClick={() => setRoomCount((r) => Math.min(200, r + 1))}
                    className="flex h-full items-center justify-center border-l border-slate-200/80 text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  Beds per room (default)
                </label>
                <div className="grid grid-cols-[1fr_1.35fr_1fr] items-center h-11 rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                  <button
                    type="button"
                    aria-label="Decrease beds per room"
                    onClick={() => setBedsPerRoom((b) => Math.max(1, b - 1))}
                    disabled={bedsPerRoom <= 1}
                    className="flex h-full items-center justify-center border-r border-slate-200/80 text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span
                    aria-label="Beds per room"
                    className="text-center text-base font-bold text-slate-900"
                  >
                    {bedsPerRoom}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase beds per room"
                    onClick={() => setBedsPerRoom((b) => Math.min(12, b + 1))}
                    className="flex h-full items-center justify-center border-l border-slate-200/80 text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 flex items-center gap-3">
                <BedDouble className="h-5 w-5 shrink-0 text-[#1D4ED8]" />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-500">
                    Total setup
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    {roomCount} Rooms • {roomCount * bedsPerRoom} Beds
                  </p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] cursor-pointer"
            >
              Create Property
            </button>
          </form>
        )}

        {/* STEP 4: Workspace Ready */}
        {step === 4 && (
          <div className="mt-2 space-y-5 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <div className="space-y-1.5">
              <RvBadge tone="blue" className="bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]">
                Workspace Ready
              </RvBadge>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 pt-1">
                Welcome to {displayOrgName}
              </h1>
              <p className="text-xs leading-relaxed text-slate-500">
                Your organization and initial setup ({propertyName || "Property"}{" "}
                • {roomCount} rooms, {roomCount * bedsPerRoom} beds) are ready.
              </p>
            </div>

            <RvButton
              type="button"
              size="lg"
              onClick={handleContinueToDashboard}
              className="w-full bg-[#1D4ED8] hover:bg-[#1E40AF]"
            >
              Continue to Dashboard
              <ArrowRight className="h-4 w-4" />
            </RvButton>
          </div>
        )}

        {/* 4 Progress Dots */}
        <div
          className="mt-6 flex items-center justify-center gap-2"
          aria-label={`Onboarding step ${step} of 4`}
        >
          {[1, 2, 3, 4].map((dot) => (
            <span
              key={dot}
              className={cn(
                "h-2 w-2 rounded-full transition-colors",
                dot === step
                  ? "bg-[#1D4ED8]"
                  : dot < step
                    ? "bg-[#3B82F6]"
                    : "bg-[#EFF6FF]"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
