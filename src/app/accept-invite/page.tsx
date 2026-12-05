"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  LogIn,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { useOrgContext } from "@/context/org-context";
import { usePGStore } from "@/context/pg-store";
import { createClient } from "@/lib/supabase/client";
import type { AcceptInvitationResult } from "@/types/org";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface AuthStatus {
  checked: boolean;
  email: string | null;
  emailConfirmed: boolean;
  authError: string | null;
}

function formatAcceptError(code: string, rawError: string): string {
  const lower = rawError.toLowerCase();

  if (lower.includes("verified email does not match")) {
    return "Your signed-in email does not match the email address on this invitation. Please sign in with the invited email.";
  }
  if (lower.includes("already an active member")) {
    return "You are already an active member of this organization.";
  }
  if (lower.includes("owner membership cannot be modified")) {
    return "Owner membership cannot be changed through an invitation.";
  }
  if (lower.includes("organization is not active") || code === "check_violation") {
    return "This organization is currently not active, so invitations cannot be accepted.";
  }
  if (lower.includes("invalid or expired invitation")) {
    return "This invitation link is invalid, expired, revoked, or has already been used.";
  }
  if (code === "NOT_CONNECTED") {
    return "Organization service is unavailable. Please try again later.";
  }

  return "Unable to accept this invitation. It may be invalid, expired, or meant for another account.";
}

function AcceptInviteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { service, refreshOrgContext } = useOrgContext();
  const { pushToast } = usePGStore();

  // Derive raw invitation token from current URL searchParams (never persist or log).
  const token = searchParams.get("token")?.trim() ?? "";

  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    checked: false,
    email: null,
    emailConfirmed: false,
    authError: null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [acceptedResult, setAcceptedResult] =
    useState<AcceptInvitationResult | null>(null);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [retryingRefresh, setRetryingRefresh] = useState(false);

  const checkAuthUser = useCallback(async () => {
    try {
      const supabase = createClient();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error) {
        if (error.name === "AuthSessionMissingError") {
          setAuthStatus({
            checked: true,
            email: null,
            emailConfirmed: false,
            authError: null,
          });
          return;
        }
        setAuthStatus({
          checked: true,
          email: null,
          emailConfirmed: false,
          authError: "Unable to verify your session. Please sign in again.",
        });
        return;
      }

      setAuthStatus({
        checked: true,
        email: user?.email ?? null,
        emailConfirmed: Boolean(user?.email_confirmed_at),
        authError: null,
      });
    } catch {
      setAuthStatus({
        checked: true,
        email: null,
        emailConfirmed: false,
        authError: "Unable to connect to authentication service.",
      });
    }
  }, []);

  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (error) {
          setAuthStatus({
            checked: true,
            email: null,
            emailConfirmed: false,
            authError:
              error.name === "AuthSessionMissingError"
                ? null
                : "Unable to verify your session. Please sign in again.",
          });
          return;
        }

        setAuthStatus({
          checked: true,
          email: user?.email ?? null,
          emailConfirmed: Boolean(user?.email_confirmed_at),
          authError: null,
        });
      } catch {
        if (!active) return;
        setAuthStatus({
          checked: true,
          email: null,
          emailConfirmed: false,
          authError: "Unable to connect to authentication service.",
        });
      }
    };

    void init();

    let unsubscribe: (() => void) | undefined;
    try {
      const supabase = createClient();
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        const nextUser = session?.user ?? null;
        setAuthStatus({
          checked: true,
          email: nextUser?.email ?? null,
          emailConfirmed: Boolean(nextUser?.email_confirmed_at),
          authError: null,
        });
      });
      unsubscribe = () => subscription.unsubscribe();
    } catch {
      // Handled by init() catch above.
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const handleAcceptInvitation = async () => {
    if (!token || submitting || acceptedResult) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const result = await service.acceptInvitation(token);
      if (!result.ok) {
        setSubmitError(formatAcceptError(result.code, result.error));
        return;
      }

      setAcceptedResult(result.data);
      setRefreshFailed(false);

      const refreshed = await refreshOrgContext(result.data.organizationId);
      if (!refreshed) {
        setRefreshFailed(true);
        pushToast({
          title: "Invitation accepted",
          description:
            "Your membership is active, but loading your organization workspace failed. Please retry refreshing.",
          variant: "warning",
        });
        return;
      }

      pushToast({
        title: "Invitation accepted",
        description: `Joined organization as ${result.data.role}.`,
        variant: "success",
      });

      router.push("/");
      router.refresh();
    } catch {
      setSubmitError(
        "Unable to accept this invitation right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetryRefresh = async () => {
    if (!acceptedResult || retryingRefresh) return;

    setRetryingRefresh(true);
    try {
      const refreshed = await refreshOrgContext(acceptedResult.organizationId);
      if (!refreshed) {
        setRefreshFailed(true);
        return;
      }

      setRefreshFailed(false);
      pushToast({
        title: "Workspace ready",
        description: `Joined organization as ${acceptedResult.role}.`,
        variant: "success",
      });

      router.push("/");
      router.refresh();
    } finally {
      setRetryingRefresh(false);
    }
  };

  const loginRedirectPath = token
    ? `/accept-invite?token=${encodeURIComponent(token)}`
    : "/accept-invite";
  const encodedNext = encodeURIComponent(loginRedirectPath);
  const loginHref = `/login?role=staff&next=${encodedNext}`;
  const signupHref = `/login?role=staff&mode=signup&next=${encodedNext}`;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1D4ED8] text-white font-bold text-base shadow-sm">
              PG
            </div>
            <div className="text-left">
              <span className="block text-lg font-bold tracking-tight text-slate-900">
                Roomvexa
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-[#1D4ED8]">
                Organization Invitation
              </span>
            </div>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 pt-2">
            Accept Team Invitation
          </h1>
          <p className="text-sm text-slate-500">
            Join an organization to manage assigned PG properties.
          </p>
        </div>

        <Card className="overflow-hidden border-slate-200 shadow-sm">
          <CardContent className="p-5 sm:p-6 space-y-4">
            {!token ? (
              <div className="space-y-4">
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <p className="font-semibold">Missing invitation token</p>
                    <p className="mt-0.5 text-amber-800">
                      This link does not include an invitation token. Please open
                      the complete invitation URL shared by your PG owner or
                      admin.
                    </p>
                  </div>
                </div>
                <Link href="/" className="block">
                  <Button variant="outline" className="w-full">
                    Return to Home
                  </Button>
                </Link>
              </div>
            ) : !authStatus.checked ? (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin text-[#1D4ED8]" />
                Checking your account session...
              </div>
            ) : acceptedResult ? (
              refreshFailed ? (
                <div className="space-y-4 py-1">
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                    <div>
                      <p className="font-semibold">
                        Invitation accepted as{" "}
                        <span className="capitalize">{acceptedResult.role}</span>
                      </p>
                      <p className="mt-0.5 text-emerald-800">
                        Your organization membership is active, but we could not
                        refresh your organization context yet.
                      </p>
                    </div>
                  </div>

                  <div
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900"
                  >
                    Please retry loading your organization workspace below. You
                    do not need to accept the invitation again.
                  </div>

                  <Button
                    type="button"
                    className="w-full"
                    onClick={() => void handleRetryRefresh()}
                    disabled={retryingRefresh}
                  >
                    {retryingRefresh ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Refreshing Organization Context...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4" />
                        Retry Context Refresh
                      </>
                    )}
                  </Button>
                </div>
              ) : (
                <div className="space-y-3 text-center py-2">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-900">
                      Invitation accepted!
                    </p>
                    <p className="text-xs text-slate-600">
                      You joined as{" "}
                      <span className="font-semibold capitalize">
                        {acceptedResult.role}
                      </span>
                      . Redirecting you to your workspace...
                    </p>
                  </div>
                </div>
              )
            ) : !authStatus.email ? (
              <div className="space-y-4">
                {authStatus.authError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
                  >
                    {authStatus.authError}
                  </div>
                )}

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                  <p className="font-semibold text-slate-900">
                    Sign in required
                  </p>
                  <p>
                    Sign in with the invited email address (or create an account
                    with that email) to accept this organization invitation.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <Link href={loginHref} className="block">
                    <Button className="w-full">
                      <LogIn className="h-4 w-4" />
                      Sign In to Accept
                    </Button>
                  </Link>
                  <Link href={signupHref} className="block">
                    <Button variant="outline" className="w-full">
                      <UserPlus className="h-4 w-4" />
                      Create Account with Invited Email
                    </Button>
                  </Link>
                </div>
              </div>
            ) : !authStatus.emailConfirmed ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs">
                  <span className="text-slate-500">Signed in as: </span>
                  <span className="font-semibold text-slate-900">
                    {authStatus.email}
                  </span>
                </div>

                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
                >
                  <MailCheck className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <p className="font-semibold">Email verification required</p>
                    <p className="mt-0.5 text-amber-800">
                      Please verify your email address from the confirmation
                      link in your inbox before accepting this invitation.
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => void checkAuthUser()}
                >
                  <RefreshCw className="h-4 w-4" />
                  I&apos;ve Verified My Email — Refresh
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 text-xs space-y-0.5">
                  <p className="text-emerald-800 font-medium">
                    Signed in &amp; verified
                  </p>
                  <p className="font-semibold text-slate-900">
                    {authStatus.email}
                  </p>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
                  >
                    {submitError}
                  </div>
                )}

                <Button
                  type="button"
                  className="w-full"
                  onClick={() => void handleAcceptInvitation()}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Accepting Invitation...
                    </>
                  ) : (
                    "Accept Invitation"
                  )}
                </Button>

                <p className="text-center text-[11px] text-slate-500">
                  Signed in with a different email?{" "}
                  <Link
                    href={loginHref}
                    className="font-medium text-[#1D4ED8] hover:underline"
                  >
                    Switch account
                  </Link>
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" />
          Invitation tokens are verified securely on the server
        </p>
      </div>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <AcceptInviteContent />
    </Suspense>
  );
}
