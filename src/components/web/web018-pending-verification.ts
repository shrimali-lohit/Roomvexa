import type { UserRole } from "@/types/pg";

export const PENDING_EMAIL_VERIFICATION_KEY =
  "roomvexa_pending_email_verification";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ROLES = new Set<UserRole>(["owner", "staff", "tenant"]);
const ALLOWED_EXACT_DESTINATIONS = new Set<string>([
  "/",
  "/onboarding",
  "/enquiries",
  "/payments",
  "/rooms",
  "/tenants",
  "/accept-invite",
]);

export interface PendingEmailVerification {
  pending: true;
  email: string;
  role: UserRole;
  nextPath: string;
  createdAt: string;
}

/**
 * Validates that a post-verification destination is a safe, allowlisted internal path.
 */
export function isAllowedPostVerificationPath(rawPath: unknown): rawPath is string {
  if (typeof rawPath !== "string" || !rawPath) return false;
  if (
    !rawPath.startsWith("/") ||
    rawPath.startsWith("//") ||
    rawPath.startsWith("/\\") ||
    rawPath.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(rawPath)
  ) {
    return false;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawPath, "https://roomvexa.local");
  } catch {
    return false;
  }

  if (parsed.origin !== "https://roomvexa.local") {
    return false;
  }

  const { pathname } = parsed;
  if (
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/signup" ||
    pathname.startsWith("/signup/") ||
    pathname === "/verify-email" ||
    pathname.startsWith("/verify-email/") ||
    pathname === "/auth/callback" ||
    pathname.startsWith("/auth/callback/")
  ) {
    return false;
  }

  return (
    ALLOWED_EXACT_DESTINATIONS.has(pathname) ||
    pathname === "/roomvexa" ||
    pathname.startsWith("/roomvexa/")
  );
}

/**
 * Normalizes a safe post-verification path for writing pending signup context.
 */
export function normalizePostVerificationPath(
  rawPath: string | null | undefined,
  role: UserRole
): string {
  if (isAllowedPostVerificationPath(rawPath)) {
    return rawPath;
  }
  return role === "owner" ? "/onboarding" : "/";
}

/**
 * Persists minimal non-secret pending email verification state in sessionStorage.
 * Never stores passwords, OTP values, or session tokens.
 */
export function savePendingEmailVerification(input: {
  email: string;
  role: UserRole;
  nextPath: string | null | undefined;
}): boolean {
  if (typeof window === "undefined") return false;
  const trimmedEmail = input.email.trim();
  if (!EMAIL_REGEX.test(trimmedEmail)) return false;
  if (!ALLOWED_ROLES.has(input.role)) return false;

  const payload: PendingEmailVerification = {
    pending: true,
    email: trimmedEmail,
    role: input.role,
    nextPath: normalizePostVerificationPath(input.nextPath, input.role),
    createdAt: new Date().toISOString(),
  };

  try {
    window.sessionStorage.setItem(
      PENDING_EMAIL_VERIFICATION_KEY,
      JSON.stringify(payload)
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads and strictly validates pending email verification context from sessionStorage.
 * Clears malformed, tampered, or unsafe entries and returns null.
 */
export function readPendingEmailVerification(): PendingEmailVerification | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(PENDING_EMAIL_VERIFICATION_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") {
      clearPendingEmailVerification();
      return null;
    }

    if (parsed.pending !== true) {
      clearPendingEmailVerification();
      return null;
    }

    const email = typeof parsed.email === "string" ? parsed.email.trim() : "";
    if (!EMAIL_REGEX.test(email)) {
      clearPendingEmailVerification();
      return null;
    }

    const role = parsed.role as UserRole;
    if (!ALLOWED_ROLES.has(role)) {
      clearPendingEmailVerification();
      return null;
    }

    if (!isAllowedPostVerificationPath(parsed.nextPath)) {
      clearPendingEmailVerification();
      return null;
    }

    const createdAt =
      typeof parsed.createdAt === "string" &&
      !Number.isNaN(Date.parse(parsed.createdAt))
        ? parsed.createdAt
        : null;

    if (!createdAt) {
      clearPendingEmailVerification();
      return null;
    }

    return {
      pending: true,
      email,
      role,
      nextPath: parsed.nextPath,
      createdAt,
    };
  } catch {
    clearPendingEmailVerification();
    return null;
  }
}

/**
 * Removes pending email verification context from sessionStorage.
 */
export function clearPendingEmailVerification(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(PENDING_EMAIL_VERIFICATION_KEY);
  } catch {
    // Ignore storage removal errors
  }
}
