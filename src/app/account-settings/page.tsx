import React, { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  WEB021AccountSettingsPage,
  type AccountSettingsUserSeed,
  type VerifiedRoleCategory,
} from "@/components/web/WEB021AccountSettingsPage";

export const metadata: Metadata = {
  title: "Roomvexa | Profile & Account Settings",
  description:
    "Manage your authenticated Roomvexa profile, security settings, and workspace account.",
};

function readMetaString(
  meta: Record<string, unknown> | undefined,
  key: string,
  maxLength = 120
): string {
  const val = meta?.[key];
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLength);
}

async function resolveVerifiedRoleCategory(
  supabase: Awaited<ReturnType<typeof createClient>>,
  user: {
    id: string;
    app_metadata?: Record<string, unknown>;
    user_metadata?: Record<string, unknown>;
  }
): Promise<VerifiedRoleCategory> {
  const appRole =
    typeof user.app_metadata?.role === "string"
      ? user.app_metadata.role
      : null;

  if (appRole === "super_admin") {
    return "super_admin";
  }

  try {
    const { data: memberships } = await supabase
      .from("organization_members")
      .select("role")
      .eq("user_id", user.id)
      .eq("status", "Active")
      .limit(1);

    if (memberships && memberships.length > 0) {
      return "workspace_staff";
    }
  } catch {
    // Fall back to verified auth metadata if membership query is unavailable
  }

  const userRole =
    typeof user.user_metadata?.role === "string"
      ? user.user_metadata.role
      : null;

  if (userRole === "tenant") {
    return "resident";
  }

  if (userRole === "owner" || userRole === "staff") {
    return "workspace_staff";
  }

  return "unassigned";
}

async function AuthenticatedAccountSettingsContent() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login?next=/account-settings");
  }

  const meta =
    user.user_metadata && typeof user.user_metadata === "object"
      ? (user.user_metadata as Record<string, unknown>)
      : undefined;

  const fullNameMeta = readMetaString(meta, "full_name", 120);
  const nameParts = fullNameMeta ? fullNameMeta.split(/\s+/) : [];
  const firstName =
    readMetaString(meta, "first_name", 60) || nameParts[0] || "";
  const lastName =
    readMetaString(meta, "last_name", 60) ||
    (nameParts.length > 1 ? nameParts.slice(1).join(" ") : "");

  const verifiedRoleCategory = await resolveVerifiedRoleCategory(
    supabase,
    user
  );

  const seed: AccountSettingsUserSeed = {
    email: user.email ?? "",
    emailConfirmed: Boolean(user.email_confirmed_at),
    newEmailPending:
      typeof user.new_email === "string" && user.new_email.trim()
        ? user.new_email.trim()
        : null,
    firstName,
    lastName,
    contactPhone:
      readMetaString(meta, "contact_phone", 24) ||
      readMetaString(meta, "phone", 24) ||
      (user.phone ?? ""),
    jobTitle: readMetaString(meta, "job_title", 80),
    department: readMetaString(meta, "department", 80),
    bio: readMetaString(meta, "bio", 240),
    verifiedRoleCategory,
  };

  return <WEB021AccountSettingsPage initialUser={seed} />;
}

export default function AccountSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="web-021-root">
          <div className="web-021-loading-shell">
            Loading account settings...
          </div>
        </div>
      }
    >
      <AuthenticatedAccountSettingsContent />
    </Suspense>
  );
}
