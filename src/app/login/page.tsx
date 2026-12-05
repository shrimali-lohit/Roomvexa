"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Home, Loader2, Lock, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { savePendingEmailVerification } from "@/components/web/web018-pending-verification";
import { usePGStore } from "@/context/pg-store";
import {
  DEMO_OWNER_ACCOUNT,
  getDemoAuthDisabledError,
  getDemoOnboardingOrg,
  isDemoAuthAllowed,
  isDemoCredentialsEmail,
  setDemoAuthSession,
} from "@/lib/demo-auth";
import type { UserRole } from "@/types/pg";
import { cn } from "@/lib/utils";

type AuthMode = "signin" | "signup" | "forgot";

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
  if (rawNext === "/login" || rawNext.startsWith("/login?")) {
    return null;
  }
  return rawNext;
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setRole } = usePGStore();

  const explicitNext = getSafeNextPath(searchParams.get("next"));
  const safeNext = explicitNext ?? "/";

  const initialRoleParam = searchParams.get("role");
  const initialRole: UserRole =
    initialRoleParam === "owner" ||
    initialRoleParam === "staff" ||
    initialRoleParam === "tenant"
      ? initialRoleParam
      : "owner";

  const initialMode: AuthMode =
    searchParams.get("mode") === "signup"
      ? "signup"
      : searchParams.get("mode") === "forgot"
        ? "forgot"
        : "signin";

  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [authMode, setAuthMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(() =>
    searchParams.get("error")
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const switchAuthMode = (nextMode: AuthMode) => {
    setAuthMode(nextMode);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedIdentifier = email.trim();
    if (!trimmedIdentifier) {
      setErrorMessage("Please enter your email address or phone number.");
      return;
    }

    if (authMode !== "forgot" && !password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedIdentifier);
    const digitsOnly = trimmedIdentifier.replace(/\D/g, "");
    const isPhone =
      !isEmail &&
      /^[+\d][\d\s()-]{6,19}$/.test(trimmedIdentifier) &&
      digitsOnly.length >= 7 &&
      digitsOnly.length <= 15;

    if (!isEmail && !isPhone) {
      setErrorMessage("Please enter a valid email address or phone number.");
      return;
    }

    const isDemoPhoneMatch =
      isPhone &&
      (digitsOnly === "919000000001" || digitsOnly === "9000000001");

    if (isDemoCredentialsEmail(trimmedIdentifier) || isDemoPhoneMatch) {
      if (!isDemoAuthAllowed()) {
        setErrorMessage(getDemoAuthDisabledError());
        return;
      }

      if (authMode === "forgot") {
        setSuccessMessage(
          "Local Demo Mode: Use password RoomvexaTest@123 to sign in."
        );
        return;
      }

      if (authMode === "signin") {
        if (password !== DEMO_OWNER_ACCOUNT.password) {
          setErrorMessage("Invalid demo password. Use RoomvexaTest@123.");
          return;
        }
        setDemoAuthSession({
          email: DEMO_OWNER_ACCOUNT.email,
          name: DEMO_OWNER_ACCOUNT.name,
          phone: DEMO_OWNER_ACCOUNT.phone,
          role: "owner",
          phoneVerified: true,
          createdAt: new Date().toISOString(),
        });
        setRole("owner");
        const demoOrg = getDemoOnboardingOrg();
        router.push(
          explicitNext ?? (demoOrg ? "/roomvexa/owner" : "/onboarding")
        );
        return;
      }

      setDemoAuthSession({
        email: DEMO_OWNER_ACCOUNT.email,
        name: fullName.trim() || DEMO_OWNER_ACCOUNT.name,
        phone: DEMO_OWNER_ACCOUNT.phone,
        role: "owner",
        phoneVerified: false,
        createdAt: new Date().toISOString(),
      });
      setRole("owner");
      router.push(
        `/verify-phone?phone=${encodeURIComponent(DEMO_OWNER_ACCOUNT.phone)}&next=${encodeURIComponent(explicitNext ?? "/onboarding")}&demo=1`
      );
      return;
    }

    if (isPhone) {
      setErrorMessage(
        "Phone number login is not enabled for this account. Please sign in with your registered email address."
      );
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();

      if (authMode === "forgot") {
        const resetRedirect = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
          explicitNext ?? "/login"
        )}`;
        const { error } = await supabase.auth.resetPasswordForEmail(
          trimmedIdentifier,
          { redirectTo: resetRedirect }
        );
        if (error) {
          setErrorMessage(error.message);
          return;
        }
        setSuccessMessage(
          "Password reset instructions have been sent to your email."
        );
        return;
      }

      if (authMode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedIdentifier,
          password,
        });

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        let targetPath = safeNext;
        if (!explicitNext && selectedRole === "owner") {
          const { data: orgRows, error: orgError } = await supabase
            .from("organizations")
            .select("id")
            .limit(1);

          if (!orgError && (!orgRows || orgRows.length === 0)) {
            targetPath = "/onboarding";
          } else {
            targetPath = "/roomvexa/owner";
          }
        }

        setRole(selectedRole);
        router.push(targetPath);
        router.refresh();
      } else {
        const defaultSignupNext =
          selectedRole === "owner" ? "/onboarding" : safeNext;
        const signupNext = explicitNext ?? defaultSignupNext;
        const callbackUrl =
          signupNext === "/"
            ? `${window.location.origin}/auth/callback`
            : `${window.location.origin}/auth/callback?next=${encodeURIComponent(signupNext)}`;

        const { data, error } = await supabase.auth.signUp({
          email: trimmedIdentifier,
          password,
          options: {
            data: {
              role: selectedRole,
              full_name: fullName.trim() || undefined,
            },
            emailRedirectTo: callbackUrl,
          },
        });

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        if (data.session) {
          setRole(selectedRole);
          router.push(signupNext);
          router.refresh();
        } else if (data.user) {
          const pendingEmail = data.user.email ?? trimmedIdentifier;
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
          setPassword("");
          setShowPassword(false);
          setSuccessMessage(
            "Account created! Check your email inbox for the confirmation link to finish signing in."
          );
        } else {
          setFullName("");
          setEmail("");
          setPassword("");
          setShowPassword(false);
          setSuccessMessage(
            "Account created! Check your email inbox for the confirmation link to finish signing in."
          );
        }
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to complete authentication."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (submitting || googleLoading) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setGoogleLoading(true);
    try {
      const supabase = createClient();
      const targetNext =
        explicitNext ?? (selectedRole === "owner" ? "/onboarding" : safeNext);
      const callbackUrl =
        targetNext === "/"
          ? `${window.location.origin}/auth/callback`
          : `${window.location.origin}/auth/callback?next=${encodeURIComponent(targetNext)}`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: callbackUrl,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        setGoogleLoading(false);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to start Google sign in."
      );
      setGoogleLoading(false);
    }
  };

  const handleDemoContinue = () => {
    setRole(selectedRole);
    router.push("/");
  };

  const isBusy = submitting || googleLoading;
  const demoEnabled = isDemoAuthAllowed();

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-[380px] rounded-3xl border border-slate-200/80 bg-white/95 px-6 py-7 shadow-xs sm:px-7">
        {demoEnabled && (
          <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5">
            <span className="text-[10px] font-bold tracking-wide text-[#1D4ED8]">
              LOCAL DEMO MODE
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedRole("owner");
                setEmail(DEMO_OWNER_ACCOUNT.email);
                setPassword(DEMO_OWNER_ACCOUNT.password);
                setFullName(DEMO_OWNER_ACCOUNT.name);
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className="text-[11px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              Fill Test Owner
            </button>
          </div>
        )}

        {/* 1. Logo & Branding */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1D4ED8] text-white shadow-xs">
            <Home className="h-5 w-5" />
          </div>
          <span className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900">
            Roomvexa
          </span>
          <span className="text-xs font-medium text-slate-500">
            Shared Living Management
          </span>
        </div>

        {/* 2. Welcome Section */}
        <div className="mt-5 text-center">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            {authMode === "signin"
              ? "Welcome back"
              : authMode === "signup"
                ? "Create your account"
                : "Forgot password"}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {authMode === "signin"
              ? "Sign in to manage your properties"
              : authMode === "signup"
                ? "Get started with Roomvexa"
                : "Enter your email to receive a reset link"}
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
                disabled={isBusy}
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

        {selectedRole === "staff" && authMode === "signup" && (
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

        {authMode === "signup" && successMessage ? (
          <button
            type="button"
            onClick={() => switchAuthMode("signin")}
            className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] cursor-pointer"
          >
            Back to Sign In
          </button>
        ) : (
          <>
            {/* Auth Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {authMode === "signup" && (
            <div>
              <label htmlFor="login-fullname" className="sr-only">
                Full Name
              </label>
              <input
                id="login-fullname"
                type="text"
                autoComplete="name"
                placeholder="Full name (optional)"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={isBusy}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50 disabled:opacity-60"
              />
            </div>
          )}

          {/* 3. Email / Phone Input */}
          <div className="relative">
            <label htmlFor="login-email" className="sr-only">
              Email or phone number
            </label>
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-email"
              type="text"
              inputMode="email"
              autoComplete="email"
              placeholder={
                authMode === "signin"
                  ? "Email or phone number"
                  : "Email address"
              }
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isBusy}
              required
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50 disabled:opacity-60"
            />
          </div>

          {/* 4. Password Input */}
          {authMode !== "forgot" && (
            <div className="relative">
              <label htmlFor="login-password" className="sr-only">
                Password
              </label>
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  authMode === "signin" ? "current-password" : "new-password"
                }
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isBusy}
                minLength={6}
                required
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:bg-slate-50 disabled:opacity-60"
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
          )}

          {/* 5. Forgot Password */}
          {authMode === "signin" && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => switchAuthMode("forgot")}
                disabled={isBusy}
                className="text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer disabled:opacity-60"
              >
                Forgot password?
              </button>
            </div>
          )}

          {/* 6. Sign In Button */}
          <button
            type="submit"
            disabled={isBusy}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {authMode === "signin"
                  ? "Signing in..."
                  : authMode === "signup"
                    ? "Creating account..."
                    : "Sending link..."}
              </>
            ) : authMode === "signin" ? (
              "Sign In"
            ) : authMode === "signup" ? (
              "Create Account"
            ) : (
              "Send Reset Link"
            )}
          </button>
        </form>

        {/* Divider + 7. Google Sign In */}
        {authMode !== "forgot" && (
          <>
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-2.5 text-slate-400">or</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isBusy}
              className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </button>
          </>
        )}
          </>
        )}

        {/* 8. Sign Up Footer */}
        <p className="mt-5 text-center text-xs text-slate-500">
          {authMode === "signin" ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => switchAuthMode("signup")}
                disabled={isBusy}
                className="font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => switchAuthMode("signin")}
                disabled={isBusy}
                className="font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
              >
                Sign in
              </button>
            </>
          )}
        </p>
      </div>

      {/* Subtle Demo Preview Shortcut */}
      <button
        type="button"
        onClick={handleDemoContinue}
        disabled={isBusy}
        className="mt-4 text-[11px] font-medium text-slate-400 hover:text-slate-600 cursor-pointer"
      >
        Preview local demo mode
      </button>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <LoginContent />
    </Suspense>
  );
}
