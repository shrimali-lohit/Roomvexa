/**
 * Pure validation, slug generation, and safe error-formatting helpers
 * for Phase 3C Organization Onboarding.
 */

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function generateOrgSlug(name: string): string {
  const raw = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (raw.length <= 80) return raw;
  return raw.slice(0, 80).replace(/-+$/g, "");
}

export function normalizeOrgSlugInput(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-");
}

export function validateOrgName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return "Organization name is required.";
  }
  if (trimmed.length < 2) {
    return "Organization name must be at least 2 characters.";
  }
  if (trimmed.length > 120) {
    return "Organization name must be 120 characters or fewer.";
  }
  return null;
}

export function validateOrgSlug(slug: string): string | null {
  const trimmed = slug.trim().toLowerCase();
  if (!trimmed) {
    return "Organization slug is required.";
  }
  if (trimmed.length < 2 || trimmed.length > 80) {
    return "Organization slug must be between 2 and 80 characters.";
  }
  if (!SLUG_REGEX.test(trimmed)) {
    return "Use lowercase letters, numbers, and single hyphens only (e.g. sunrise-pg-management).";
  }
  return null;
}

export function formatCreateOrgError(code: string, rawError: string): string {
  const lower = rawError.toLowerCase();

  if (
    code === "23505" ||
    code === "unique_violation" ||
    lower.includes("uq_organizations_slug") ||
    lower.includes("duplicate key") ||
    lower.includes("already exists")
  ) {
    return "This workspace slug is already taken. Please choose a different slug.";
  }

  if (
    code === "42501" ||
    code === "insufficient_privilege" ||
    lower.includes("authentication required") ||
    lower.includes("jwt")
  ) {
    return "Your session has expired. Please sign in again to create your workspace.";
  }

  if (code === "23514" || code === "check_violation") {
    return "Please enter a valid organization name (2–120 characters) and lowercase hyphenated slug (2–80 characters).";
  }

  if (
    lower.includes("failed to fetch") ||
    lower.includes("network") ||
    lower.includes("fetcherror")
  ) {
    return "Network error while creating your workspace. Check your connection and try again.";
  }

  if (code === "NOT_CONNECTED") {
    return "Workspace service is currently unavailable. Please try again shortly.";
  }

  return "Unable to create your workspace right now. Please try again.";
}
