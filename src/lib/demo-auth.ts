/**
 * Development-only Local Demo Authentication & Onboarding state.
 * Strictly isolated from Supabase Auth and PostgreSQL.
 * Never activates in production or when NEXT_PUBLIC_DEMO_AUTH !== "true".
 */

export const DEMO_OWNER_ACCOUNT = {
  name: "Roomvexa Test Owner",
  email: "owner@test.roomvexa.local",
  phone: "+919000000001",
  password: "RoomvexaTest@123",
  otp: "123456",
} as const;

const DEMO_SESSION_KEY = "roomvexa_demo_auth_session_v1";
const DEMO_ORG_KEY = "roomvexa_demo_onboarding_org_v1";
export const DEMO_AUTH_COOKIE = "roomvexa_demo_session";

function syncDemoCookie(active: boolean): void {
  if (typeof document === "undefined") return;
  try {
    if (active && isDemoAuthAllowed()) {
      document.cookie = `${DEMO_AUTH_COOKIE}=1; Path=/; SameSite=Lax`;
    } else {
      document.cookie = `${DEMO_AUTH_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
  } catch {
    // Ignore cookie access errors
  }
}

export interface DemoAuthSession {
  email: string;
  name: string;
  phone: string;
  role: "owner";
  phoneVerified: boolean;
  createdAt: string;
}

export interface DemoOnboardingOrg {
  country: string;
  accommodationType: string;
  name: string;
  slug: string;
  propertyName?: string;
  propertyAddress?: string;
  propertyCity?: string;
  propertyPin?: string;
  roomCount?: number;
  bedsPerRoom?: number;
}

export function isDemoAuthAllowed(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  if (process.env.NEXT_PUBLIC_DEMO_AUTH !== "true") return false;
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host !== "localhost" && host !== "127.0.0.1") {
      return false;
    }
  }
  return true;
}

export function isDemoCredentialsEmail(email: string): boolean {
  return email.trim().toLowerCase() === DEMO_OWNER_ACCOUNT.email;
}

export function getDemoAuthDisabledError(): string {
  if (process.env.NODE_ENV === "production") {
    return "Local demo authentication is disabled in production.";
  }
  return "Local demo authentication is disabled. Set NEXT_PUBLIC_DEMO_AUTH=true in .env.local to use test credentials.";
}

export function getDemoAuthSession(): DemoAuthSession | null {
  if (!isDemoAuthAllowed() || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoAuthSession;
    syncDemoCookie(true);
    return parsed;
  } catch {
    return null;
  }
}

export function setDemoAuthSession(session: DemoAuthSession): void {
  if (!isDemoAuthAllowed() || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
    syncDemoCookie(true);
  } catch {
    // Ignore storage errors
  }
}

export function clearDemoAuthSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DEMO_SESSION_KEY);
    syncDemoCookie(false);
  } catch {
    // Ignore storage errors
  }
}

export function getDemoOnboardingOrg(): DemoOnboardingOrg | null {
  if (!isDemoAuthAllowed() || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DEMO_ORG_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoOnboardingOrg;
  } catch {
    return null;
  }
}

export function setDemoOnboardingOrg(org: DemoOnboardingOrg): void {
  if (!isDemoAuthAllowed() || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_ORG_KEY, JSON.stringify(org));
  } catch {
    // Ignore storage errors
  }
}
