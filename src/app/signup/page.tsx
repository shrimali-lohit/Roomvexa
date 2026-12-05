"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { savePendingEmailVerification } from "@/components/web/web018-pending-verification";
import { useLegalContext } from "@/context/legal-context";
import { usePGStore } from "@/context/pg-store";
import {
  DEMO_OWNER_ACCOUNT,
  getDemoAuthDisabledError,
  isDemoAuthAllowed,
  isDemoCredentialsEmail,
  setDemoAuthSession,
} from "@/lib/demo-auth";
import type { UserRole } from "@/types/pg";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS: { id: UserRole; label: string }[] = [
  { id: "owner", label: "Owner" },
  { id: "staff", label: "Staff" },
  { id: "tenant", label: "Tenant" },
];

function getSafeNextPath(rawNext: string | null): string | null {
  if (!rawNext) return null;
  if (
    !rawNext.startsWith("/") ||
    rawNext.startsWith("//") ||
    rawNext.startsWith("/\\")
  ) {
    return null;
  }
  if (
    rawNext === "/login" ||
    rawNext.startsWith("/login?") ||
    rawNext === "/signup" ||
    rawNext.startsWith("/signup?")
  ) {
    return null;
  }
  return rawNext;
}

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setRole } = usePGStore();
  const { recordAcceptance } = useLegalContext();

  const explicitNext = getSafeNextPath(searchParams.get("next"));
  const initialRoleParam = searchParams.get("role");
  const initialRole: UserRole =
    initialRoleParam === "owner" ||
    initialRoleParam === "staff" ||
    initialRoleParam === "tenant"
      ? initialRoleParam
      : "owner";

  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [policyModal, setPolicyModal] = useState<"terms" | "privacy" | null>(
    null
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(() =>
    searchParams.get("notice") === "verify_email_required"
      ? "Please create an account before verifying your email."
      : null
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loginHref = (() => {
    const params = new URLSearchParams();
    if (selectedRole !== "owner") params.set("role", selectedRole);
    if (explicitNext) params.set("next", explicitNext);
    const qs = params.toString();
    return qs ? `/login?${qs}` : "/login";
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (trimmedPhone && !/^[+\d][\d\s()-]{6,19}$/.test(trimmedPhone)) {
      setErrorMessage("Please enter a valid phone number.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }

    if (!agreedToTerms) {
      setErrorMessage("Please agree to the Terms & Privacy Policy to continue.");
      return;
    }

    if (isDemoCredentialsEmail(trimmedEmail)) {
      if (!isDemoAuthAllowed()) {
        setErrorMessage(getDemoAuthDisabledError());
        return;
      }

      const demoPhone = trimmedPhone || DEMO_OWNER_ACCOUNT.phone;
      setDemoAuthSession({
        email: DEMO_OWNER_ACCOUNT.email,
        name: trimmedName,
        phone: demoPhone,
        role: "owner",
        phoneVerified: false,
        createdAt: new Date().toISOString(),
      });
      recordAcceptance({
        userId: DEMO_OWNER_ACCOUNT.email,
        documentIds: ["terms", "privacy"],
        consentType: "owner_signup",
        accountContext: `demo:${selectedRole}`,
      });
      setRole("owner");
      router.push(
        `/verify-phone?phone=${encodeURIComponent(demoPhone)}&next=${encodeURIComponent(explicitNext ?? "/onboarding")}&demo=1`
      );
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const defaultSignupNext =
        selectedRole === "owner" ? "/onboarding" : "/";
      const signupNext = explicitNext ?? defaultSignupNext;
      const callbackUrl =
        signupNext === "/"
          ? `${window.location.origin}/auth/callback`
          : `${window.location.origin}/auth/callback?next=${encodeURIComponent(signupNext)}`;

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            role: selectedRole,
            full_name: trimmedName,
            phone: trimmedPhone || undefined,
          },
          emailRedirectTo: callbackUrl,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.user?.id) {
        recordAcceptance({
          userId: data.user.id,
          documentIds: ["terms", "privacy"],
          consentType: "owner_signup",
          accountContext: `supabase:${selectedRole}`,
        });
      }

      if (data.session) {
        setRole(selectedRole);
        router.push(signupNext);
        router.refresh();
      } else if (data.user) {
        const pendingEmail = data.user.email ?? trimmedEmail;
        const saved = savePendingEmailVerification({
          email: pendingEmail,
          role: selectedRole,
          nextPath: signupNext,
        });
        if (saved) {
          router.push("/verify-email");
          return;
        }
        setFullName("");
        setEmail("");
        setPhone("");
        setPassword("");
        setShowPassword(false);
        setAgreedToTerms(false);
        setSuccessMessage(
          "Account created! Check your email inbox for the confirmation link to finish signing in."
        );
      } else {
        setFullName("");
        setEmail("");
        setPhone("");
        setPassword("");
        setShowPassword(false);
        setAgreedToTerms(false);
        setSuccessMessage(
          "Account created! Check your email inbox for the confirmation link to finish signing in."
        );
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to create your account."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const demoEnabled = isDemoAuthAllowed();

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-[380px] rounded-3xl border border-slate-200/80 bg-white/95 px-6 py-6 shadow-xs sm:px-7">
        {/* 1. Back Arrow */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href={loginHref}
            aria-label="Back to sign in"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          {demoEnabled && (
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8]">
                LOCAL DEMO MODE
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedRole("owner");
                  setFullName(DEMO_OWNER_ACCOUNT.name);
                  setEmail(DEMO_OWNER_ACCOUNT.email);
                  setPhone(DEMO_OWNER_ACCOUNT.phone);
                  setPassword(DEMO_OWNER_ACCOUNT.password);
                  setAgreedToTerms(true);
                  setErrorMessage(null);
                }}
                className="text-[11px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                Fill Demo
              </button>
            </div>
          )}
        </div>

        {/* 2. Centered Icon + 3. Heading + 4. Subtitle */}
        <div className="mt-1 flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
            <UserPlus className="h-5 w-5" />
          </div>
          <h1 className="mt-3 text-lg font-bold tracking-tight text-slate-900">
            Create your account
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Get started with Roomvexa
          </p>
        </div>

        {/* Compact Portal Role Selector */}
        <div
          className="mt-4 grid grid-cols-3 rounded-xl bg-slate-100 p-1"
          role="tablist"
          aria-label="Select portal role"
        >
          {ROLE_OPTIONS.map((option) => {
            const active = selectedRole === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={submitting}
                onClick={() => {
                  setSelectedRole(option.id);
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className={cn(
                  "rounded-lg py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-60",
                  active
                    ? "bg-white text-[#1D4ED8] font-semibold shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {selectedRole === "staff" && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Staff members normally join via an invite link from their PG Owner.
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mt-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2.5 text-xs text-[#1E293B]"
          >
            {successMessage}
          </div>
        )}

        {successMessage ? (
          <Link
            href={loginHref}
            className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF]"
          >
            Back to Sign In
          </Link>
        ) : (
          /* 5. Compact Stacked Inputs */
        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-2.5">
          <div className="relative">
            <label htmlFor="signup-name" className="sr-only">
              Full Name
            </label>
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={submitting}
              required
              className="h-10.5 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50 disabled:opacity-60"
            />
          </div>

          <div className="relative">
            <label htmlFor="signup-email" className="sr-only">
              Email Address
            </label>
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              required
              className="h-10.5 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50 disabled:opacity-60"
            />
          </div>

          <div className="relative">
            <label htmlFor="signup-phone" className="sr-only">
              Phone Number
            </label>
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="signup-phone"
              type="tel"
              autoComplete="tel"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={submitting}
              className="h-10.5 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50 disabled:opacity-60"
            />
          </div>

          <div className="relative">
            <label htmlFor="signup-password" className="sr-only">
              Create Password
            </label>
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              minLength={6}
              required
              className="h-10.5 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50 disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* 6. Terms Checkbox */}
          <div className="flex items-start gap-2 pt-1 text-xs text-slate-600">
            <input
              id="signup-terms"
              type="checkbox"
              aria-label="I agree to Roomvexa Terms & Conditions and acknowledge the Privacy Policy."
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              disabled={submitting}
              className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-[#1D4ED8] accent-[#1D4ED8] focus:ring-[#1D4ED8] cursor-pointer"
            />
            <span className="leading-snug">
              <label htmlFor="signup-terms" className="cursor-pointer select-none">
                I agree to Roomvexa{" "}
              </label>
              <Link
                href="/legal/terms"
                className="font-medium text-[#1D4ED8] hover:text-[#1E40AF] hover:underline"
              >
                Terms &amp; Conditions
              </Link>{" "}
              and acknowledge the{" "}
              <Link
                href="/legal/privacy"
                className="font-medium text-[#1D4ED8] hover:text-[#1E40AF] hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </div>

          {/* 7. Primary Full-Width Blue Button */}
          <button
            type="submit"
            disabled={submitting}
            className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>
        )}

        {/* 8. Footer */}
        <p className="mt-4 text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link
            href={loginHref}
            className="font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
          >
            Sign in
          </Link>
        </p>
      </div>

      {/* Terms / Privacy Modal */}
      {policyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            policyModal === "terms" ? "Terms of Service" : "Privacy Policy"
          }
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                {policyModal === "terms"
                  ? "Roomvexa Terms of Service"
                  : "Roomvexa Privacy Policy"}
              </h2>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                aria-label="Close"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {policyModal === "terms"
                ? "By creating a Roomvexa workspace, you agree to manage property, resident, and billing records lawfully and maintain accurate organization access controls for your team."
                : "Roomvexa stores only the account and workspace details required to operate your shared living properties, authenticate users via Supabase Auth, and keep organization data isolated."}
            </p>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="inline-flex h-9 items-center justify-center rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <SignUpContent />
    </Suspense>
  );
}
