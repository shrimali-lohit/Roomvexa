import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

const ALLOWED_OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

const ALLOWED_EXACT_NEXT_PATHS = new Set<string>([
  "/",
  "/onboarding",
  "/reset-password",
  "/verify-phone",
  "/accept-invite",
  "/enquiries",
  "/payments",
  "/rooms",
  "/tenants",
]);

const RECOVERY_COOKIE_NAME = "roomvexa_recovery_pending";
const RECOVERY_COOKIE_MAX_AGE_SECONDS = 15 * 60;

function getSafeNextPath(rawNext: string | null): string | null {
  if (!rawNext) return null;
  if (
    !rawNext.startsWith("/") ||
    rawNext.startsWith("//") ||
    rawNext.startsWith("/\\") ||
    rawNext.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(rawNext)
  ) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawNext, "https://roomvexa.local");
  } catch {
    return null;
  }

  if (parsed.origin !== "https://roomvexa.local") {
    return null;
  }

  const { pathname, search } = parsed;
  if (
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/auth/callback" ||
    pathname.startsWith("/auth/callback/")
  ) {
    return null;
  }

  const isAllowed =
    ALLOWED_EXACT_NEXT_PATHS.has(pathname) ||
    pathname === "/roomvexa" ||
    pathname.startsWith("/roomvexa/");

  if (!isAllowed) {
    return null;
  }

  return `${pathname}${search}`;
}

function classifyRecoveryErrorCode(rawMessage: string | null | undefined): string {
  const lower = (rawMessage ?? "").toLowerCase();
  if (lower.includes("code verifier") || lower.includes("pkce")) {
    return "recovery_pkce";
  }
  if (
    lower.includes("expired") ||
    lower.includes("invalid") ||
    lower.includes("otp") ||
    lower.includes("already") ||
    lower.includes("access_denied")
  ) {
    return "recovery_expired";
  }
  return "recovery_invalid";
}

function formatSafeCallbackError(rawMessage: string | null | undefined): string {
  const lower = (rawMessage ?? "").toLowerCase();

  if (lower.includes("code verifier") || lower.includes("pkce")) {
    return "Please open the confirmation link in the same browser where you signed up, or sign in with your email and password.";
  }
  if (
    lower.includes("expired") ||
    lower.includes("invalid") ||
    lower.includes("otp") ||
    lower.includes("already")
  ) {
    return "This confirmation link is invalid or has expired. Please sign in to continue.";
  }
  if (lower.includes("access_denied")) {
    return "Authentication was cancelled. Please try signing in again.";
  }
  return "Unable to complete email verification. Please sign in to continue.";
}

function buildLoginErrorRedirect(
  requestUrl: string,
  safeError: string,
  safeNext: string | null
): NextResponse {
  const loginUrl = new URL("/login", requestUrl);
  loginUrl.searchParams.set("error", safeError);
  if (safeNext) {
    loginUrl.searchParams.set("next", safeNext);
  }
  return NextResponse.redirect(loginUrl);
}

function buildRecoveryErrorRedirect(
  requestUrl: string,
  errorCode: string
): NextResponse {
  const resetUrl = new URL("/reset-password", requestUrl);
  resetUrl.searchParams.set("error", errorCode);
  return NextResponse.redirect(resetUrl);
}

function buildSuccessRedirect(
  request: NextRequest,
  destination: string,
  isRecovery: boolean,
  pendingCookies: {
    name: string;
    value: string;
    options?: Parameters<NextResponse["cookies"]["set"]>[2];
  }[]
): NextResponse {
  const response = NextResponse.redirect(new URL(destination, request.url));
  pendingCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  if (isRecovery) {
    response.cookies.set(RECOVERY_COOKIE_NAME, "1", {
      path: "/reset-password",
      maxAge: RECOVERY_COOKIE_MAX_AGE_SECONDS,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
      httpOnly: false,
    });
  }
  return response;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const rawType = searchParams.get("type");
  const callbackError = searchParams.get("error");
  const callbackErrorDesc = searchParams.get("error_description");
  const safeNext = getSafeNextPath(searchParams.get("next"));
  const isRecoveryFlow =
    rawType === "recovery" || safeNext === "/reset-password";
  const successDestination = isRecoveryFlow ? "/reset-password" : (safeNext ?? "/");

  if (callbackError) {
    if (isRecoveryFlow) {
      return buildRecoveryErrorRedirect(
        request.url,
        classifyRecoveryErrorCode(callbackErrorDesc ?? callbackError)
      );
    }
    return buildLoginErrorRedirect(
      request.url,
      formatSafeCallbackError(callbackErrorDesc ?? callbackError),
      safeNext
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    if (isRecoveryFlow) {
      return buildRecoveryErrorRedirect(request.url, "recovery_unavailable");
    }
    return buildLoginErrorRedirect(
      request.url,
      "Authentication service is temporarily unavailable.",
      safeNext
    );
  }

  const pendingCookies: {
    name: string;
    value: string;
    options?: Parameters<NextResponse["cookies"]["set"]>[2];
  }[] = [];

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          pendingCookies.push({ name, value, options });
        });
      },
    },
  });

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return buildSuccessRedirect(
        request,
        successDestination,
        isRecoveryFlow,
        pendingCookies
      );
    }
    if (isRecoveryFlow) {
      return buildRecoveryErrorRedirect(
        request.url,
        classifyRecoveryErrorCode(error.message)
      );
    }
    return buildLoginErrorRedirect(
      request.url,
      formatSafeCallbackError(error.message),
      safeNext
    );
  }

  if (
    tokenHash &&
    rawType &&
    ALLOWED_OTP_TYPES.has(rawType as EmailOtpType)
  ) {
    const { error } = await supabase.auth.verifyOtp({
      type: rawType as EmailOtpType,
      token_hash: tokenHash,
    });
    if (!error) {
      return buildSuccessRedirect(
        request,
        successDestination,
        isRecoveryFlow,
        pendingCookies
      );
    }
    if (isRecoveryFlow) {
      return buildRecoveryErrorRedirect(
        request.url,
        classifyRecoveryErrorCode(error.message)
      );
    }
    return buildLoginErrorRedirect(
      request.url,
      formatSafeCallbackError(error.message),
      safeNext
    );
  }

  if (isRecoveryFlow) {
    return buildRecoveryErrorRedirect(request.url, "recovery_missing");
  }

  return buildLoginErrorRedirect(
    request.url,
    "Missing or invalid verification parameters. Please sign in to continue.",
    safeNext
  );
}
