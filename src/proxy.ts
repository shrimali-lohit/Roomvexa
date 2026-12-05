/**
 * Roomvexa Portal — Server-Side Route Protection & Role Guard (Phase 1 Stabilization)
 *
 * Covers all /roomvexa and /roomvexa/* routes:
 * - Intentionally public: /roomvexa/pricing
 * - Mock showcase routes (/roomvexa/auth, /roomvexa/onboarding):
 *     Redirected to /login and /onboarding in production; gated behind auth in dev.
 * - Demo mode bypass (NODE_ENV !== "production" + NEXT_PUBLIC_DEMO_AUTH=true + localhost):
 *     Requires an active demo session cookie (roomvexa_demo_session=1), so unauthenticated
 *     requests in dev are still redirected to /login?next=<safe-return-path>.
 * - Real Supabase users:
 *     JWT verified via supabase.auth.getUser().
 *     Role-based routing enforces Super Admin, Resident, and Owner/Staff separation.
 */

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ROOMVEXA_ROUTES = new Set(["/roomvexa/pricing"]);

const SHOWCASE_REDIRECTS_IN_PROD: Record<string, string> = {
  "/roomvexa/auth": "/login",
  "/roomvexa/onboarding": "/onboarding",
};

function getSafeNextPath(rawNext: string): string | null {
  if (!rawNext) return null;
  if (!rawNext.startsWith("/")) return null;
  if (rawNext.startsWith("//") || rawNext.startsWith("/\\")) return null;
  if (
    rawNext === "/login" ||
    rawNext.startsWith("/login?") ||
    rawNext === "/onboarding" ||
    rawNext.startsWith("/onboarding?")
  ) {
    return null;
  }
  return rawNext;
}

function isAdminPath(pathname: string): boolean {
  return pathname === "/roomvexa/admin" || pathname.startsWith("/roomvexa/admin/");
}

function isResidentPath(pathname: string): boolean {
  return (
    pathname === "/roomvexa/resident" || pathname.startsWith("/roomvexa/resident/")
  );
}

export async function proxy(request: NextRequest) {
  const { pathname, hostname } = request.nextUrl;
  const isProd = process.env.NODE_ENV === "production";
  const demoAuthFlag = process.env.NEXT_PUBLIC_DEMO_AUTH === "true";

  // 1. Intentionally public routes under /roomvexa/*
  if (PUBLIC_ROOMVEXA_ROUTES.has(pathname)) {
    return NextResponse.next();
  }

  // 2. Mock showcase routes should never serve mock auth/onboarding forms in production
  const prodRedirectTarget = SHOWCASE_REDIRECTS_IN_PROD[pathname];
  if (prodRedirectTarget && isProd) {
    return NextResponse.redirect(new URL(prodRedirectTarget, request.url));
  }

  // 3. Local demo session bypass (strictly non-production, localhost, and active demo cookie)
  const isDemoEnv =
    !isProd &&
    demoAuthFlag &&
    (hostname === "localhost" || hostname === "127.0.0.1");
  const hasDemoCookie = request.cookies.get("roomvexa_demo_session")?.value === "1";

  if (isDemoEnv && hasDemoCookie) {
    return NextResponse.next();
  }

  // 4. Supabase client check
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    if (isProd) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  const response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Verify JWT server-side
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    const safeNext = getSafeNextPath(pathname);
    if (safeNext) {
      loginUrl.searchParams.set("next", safeNext);
    }
    return NextResponse.redirect(loginUrl);
  }

  // 5. Role-based route enforcement for authenticated real users
  const appRole =
    typeof user.app_metadata?.role === "string" ? user.app_metadata.role : null;
  const userRole =
    typeof user.user_metadata?.role === "string" ? user.user_metadata.role : null;

  if (isAdminPath(pathname)) {
    if (appRole !== "super_admin") {
      return NextResponse.redirect(new URL("/roomvexa/owner", request.url));
    }
    return response;
  }

  if (isResidentPath(pathname)) {
    if (userRole !== "tenant" && appRole !== "super_admin") {
      return NextResponse.redirect(new URL("/roomvexa/owner", request.url));
    }
    return response;
  }

  // Owner & shared /roomvexa/* routes: prevent pure tenant accounts without org membership
  if (userRole === "tenant" && appRole !== "super_admin") {
    const { data: memberships } = await supabase
      .from("organization_members")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "Active")
      .limit(1);

    if (!memberships || memberships.length === 0) {
      return NextResponse.redirect(new URL("/roomvexa/resident", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/roomvexa", "/roomvexa/:path*"],
};
