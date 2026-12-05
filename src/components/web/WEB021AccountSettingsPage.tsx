"use client";

import React, { useState } from "react";
import Link from "next/link";
import "./web-021.css";
import { useOrgContext } from "@/context/org-context";
import {
  WEB021ProfileTab,
  type AccountProfileValues,
} from "./WEB021ProfileTab";
import { WEB021PreferencesTab } from "./WEB021PreferencesTab";
import { WEB021SecurityTab } from "./WEB021SecurityTab";
import { WEB021NotificationsTab } from "./WEB021NotificationsTab";
import { WEB021AccountTab } from "./WEB021AccountTab";

export type VerifiedRoleCategory =
  | "super_admin"
  | "workspace_staff"
  | "resident"
  | "unassigned";

export interface AccountSettingsUserSeed {
  email: string;
  emailConfirmed: boolean;
  newEmailPending: string | null;
  firstName: string;
  lastName: string;
  contactPhone: string;
  jobTitle: string;
  department: string;
  bio: string;
  verifiedRoleCategory: VerifiedRoleCategory;
}

type SettingsTabId =
  | "profile"
  | "preferences"
  | "security"
  | "notifications"
  | "account";

const TAB_GROUPS: {
  group: string;
  items: { id: SettingsTabId; label: string }[];
}[] = [
  {
    group: "Personal",
    items: [
      { id: "profile", label: "Personal profile" },
      { id: "preferences", label: "Preferences" },
    ],
  },
  {
    group: "Account security",
    items: [
      { id: "security", label: "Password & security" },
      { id: "notifications", label: "Notifications" },
    ],
  },
  {
    group: "Account",
    items: [{ id: "account", label: "Account management" }],
  },
];

function deriveInitials(
  firstName: string,
  lastName: string,
  email: string
): string {
  const f = firstName.trim().charAt(0);
  const l = lastName.trim().charAt(0);
  if (f && l) return `${f}${l}`.toUpperCase();
  if (f) return firstName.trim().slice(0, 2).toUpperCase();
  if (email.trim()) return email.trim().slice(0, 2).toUpperCase();
  return "U";
}

function resolvePortalReturnLink(category: VerifiedRoleCategory): {
  href: string;
  label: string;
} | null {
  switch (category) {
    case "super_admin":
      return { href: "/roomvexa/admin", label: "Super Admin Console" };
    case "workspace_staff":
      return { href: "/roomvexa/owner", label: "Workspace Dashboard" };
    case "resident":
      return { href: "/roomvexa/resident", label: "Resident Portal" };
    default:
      return null;
  }
}

/**
 * Shared authenticated personal Profile & Account Settings experience for WEB-021 (/account-settings).
 */
export function WEB021AccountSettingsPage({
  initialUser,
}: {
  initialUser: AccountSettingsUserSeed;
}) {
  const { organization } = useOrgContext();
  const [activeTab, setActiveTab] = useState<SettingsTabId>("profile");
  const [profileSummary, setProfileSummary] = useState<AccountProfileValues>({
    firstName: initialUser.firstName,
    lastName: initialUser.lastName,
    email: initialUser.email,
    contactPhone: initialUser.contactPhone,
    jobTitle: initialUser.jobTitle,
    department: initialUser.department,
    bio: initialUser.bio,
  });

  const initials = deriveInitials(
    profileSummary.firstName,
    profileSummary.lastName,
    profileSummary.email
  );
  const portalReturn = resolvePortalReturnLink(
    initialUser.verifiedRoleCategory
  );

  return (
    <div className="web-021-root">
      <header className="web-021-top">
        <div className="web-021-wrap web-021-topin">
          <Link
            className="web-021-brand"
            href={portalReturn?.href ?? "/website"}
          >
            room<span>vexa</span>
          </Link>

          <div className="web-021-topright">
            {organization ? (
              <span className="web-021-org" title={organization.name}>
                {organization.name}
              </span>
            ) : null}
            {portalReturn ? (
              <Link className="web-021-return-link" href={portalReturn.href}>
                ← {portalReturn.label}
              </Link>
            ) : null}
            <span className="web-021-avatar" aria-hidden="true">
              {initials}
            </span>
          </div>
        </div>
      </header>

      <main className="web-021-wrap">
        <div className="web-021-crumb">
          Workspace / Settings / <b>My account</b>
        </div>

        <div className="web-021-heading">
          <div>
            <h1>Profile &amp; account settings</h1>
            <p>
              Manage your personal information, preferences and account
              security.
            </p>
          </div>
          <span className="web-021-pill">PERSONAL ACCOUNT</span>
        </div>

        <div className="web-021-layout">
          <aside className="web-021-side">
            <div role="tablist" aria-label="Account settings sections">
              {TAB_GROUPS.map((section) => (
                <React.Fragment key={section.group}>
                  <div className="web-021-group">{section.group}</div>
                  {section.items.map((item) => {
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        id={`tab-${item.id}`}
                        role="tab"
                        aria-selected={isActive}
                        aria-controls={`web-021-panel-${item.id}`}
                        className={isActive ? "active" : undefined}
                        onClick={() => setActiveTab(item.id)}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </aside>

          <section className="web-021-content">
            {activeTab === "profile" ? (
              <WEB021ProfileTab
                initialProfile={profileSummary}
                emailConfirmed={initialUser.emailConfirmed}
                initialPendingEmail={initialUser.newEmailPending}
                initials={initials}
                onProfileSaved={(saved) => setProfileSummary(saved)}
              />
            ) : activeTab === "preferences" ? (
              <WEB021PreferencesTab />
            ) : activeTab === "security" ? (
              <WEB021SecurityTab />
            ) : activeTab === "notifications" ? (
              <WEB021NotificationsTab />
            ) : (
              <WEB021AccountTab emailConfirmed={initialUser.emailConfirmed} />
            )}
          </section>
        </div>
      </main>

      <footer className="web-021-footer">
        © 2026 Roomvexa. All rights reserved. · Profile &amp; account settings
      </footer>
    </div>
  );
}
