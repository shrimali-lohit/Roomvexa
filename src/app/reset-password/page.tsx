import React, { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { WEB017ResetPasswordPage } from "@/components/web/WEB017ResetPasswordPage";

export const metadata: Metadata = {
  title: "Roomvexa | Set New Password",
  description:
    "Verify your recovery session and set a new password for your Roomvexa account.",
};

const ALLOWED_RECOVERY_ERROR_CODES = new Set<string>([
  "recovery_pkce",
  "recovery_expired",
  "recovery_unavailable",
  "recovery_missing",
  "recovery_invalid",
]);

function normalizeRecoveryErrorCode(
  rawError: string | string[] | undefined
): string | null {
  const candidate = Array.isArray(rawError) ? rawError[0] : rawError;
  if (!candidate) return null;
  return ALLOWED_RECOVERY_ERROR_CODES.has(candidate)
    ? candidate
    : "recovery_invalid";
}

interface ResetPasswordPageProps {
  searchParams: Promise<{ error?: string | string[] }>;
}

async function ResetPasswordContent({
  searchParams,
}: ResetPasswordPageProps) {
  const resolvedSearchParams = await searchParams;
  const safeErrorCode = normalizeRecoveryErrorCode(resolvedSearchParams.error);
  const cookieStore = await cookies();
  const hasRecoveryMarker =
    cookieStore.get("roomvexa_recovery_pending")?.value === "1";

  return (
    <WEB017ResetPasswordPage
      initialErrorCode={safeErrorCode}
      hasRecoveryMarker={hasRecoveryMarker}
    />
  );
}

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <Suspense fallback={<WEB017ResetPasswordPage />}>
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}
