"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  History,
  Info,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useOrgContext } from "@/context/org-context";
import { createClient } from "@/lib/supabase/client";
import type {
  OrganizationInvitation,
  OrganizationMember,
  OrganizationMemberAudit,
  OrgRole,
} from "@/types/org";
import { WEB022InviteModal } from "@/components/web/WEB022InviteModal";
import {
  WEB022MemberDrawer,
  type WEB022DrawerTarget,
} from "@/components/web/WEB022MemberDrawer";
import { WEB022MembersTable } from "@/components/web/WEB022MembersTable";
import "@/components/web/web-022.css";

interface CurrentUserIdentity {
  userId: string | null;
  email: string | null;
  fullName: string | null;
  appRole: string | null;
}

interface OrgTeamSnapshot {
  organizationId: string | null;
  members: OrganizationMember[];
  invitations: OrganizationInvitation[];
  auditLogs: OrganizationMemberAudit[];
  fetchedAtMs: number;
}

const EMPTY_IDENTITY: CurrentUserIdentity = {
  userId: null,
  email: null,
  fullName: null,
  appRole: null,
};

const EMPTY_SNAPSHOT: OrgTeamSnapshot = {
  organizationId: null,
  members: [],
  invitations: [],
  auditLogs: [],
  fetchedAtMs: 0,
};

const ROLE_CARDS: { role: string; summary: string }[] = [
  {
    role: "Owner",
    summary:
      "Full organization control, billing/plan visibility, invite & manage Admins, Managers and Caretakers, and protected ownership status.",
  },
  {
    role: "Admin",
    summary:
      "Invite and manage Property Managers and Caretakers, revoke non-admin invitations, and view audit logs. Cannot modify Owners or other Admins.",
  },
  {
    role: "Property Manager",
    summary:
      "Organization operational role with read-only access to the team directory. Cannot invite members, modify roles, or view pending invitations.",
  },
  {
    role: "Caretaker",
    summary:
      "Day-to-day operational support role with read-only access to the team directory. Cannot invite members, modify roles, or view pending invitations.",
  },
];

const SECURITY_CHECKLIST_ITEMS: string[] = [
  "Organization-level RBAC enforced via Supabase SECURITY DEFINER RPCs",
  "Supabase Row Level Security (FORCE ROW LEVEL SECURITY) on org tables",
  "Invitation tokens hashed with SHA-256 (raw token never stored or listed)",
  "Configurable invitation expiration (1–720 hours) & verified-email match",
  "Append-only organization_member_audit log for invites, role & status changes",
  "Last-active-owner trigger & owner RPCs prevent accidental owner lockout",
];

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

function shortUuid(id: string | null | undefined): string {
  if (!id) return "—";
  return `${id.slice(0, 8)}…`;
}

function roleDisplayLabel(role: OrgRole | null): string {
  if (role === "owner") return "Owner";
  if (role === "admin") return "Admin";
  if (role === "manager") return "Property Manager";
  if (role === "caretaker") return "Caretaker";
  return "No active role";
}

export function WEB022TeamMembersPage() {
  const {
    isConnected,
    organization,
    organizations,
    role: orgRole,
    userId,
    loading: orgLoading,
    error: orgError,
    service,
    selectOrganization,
    refreshOrgContext,
  } = useOrgContext();

  const isLiveOrg = Boolean(isConnected && organization);
  const isOrgAdminOrOwner = orgRole === "owner" || orgRole === "admin";
  const isOrgActive = organization?.status === "Active";

  const [identityState, setIdentityState] =
    useState<CurrentUserIdentity>(EMPTY_IDENTITY);

  const [snapshot, setSnapshot] = useState<OrgTeamSnapshot>(EMPTY_SNAPSHOT);
  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [drawerTarget, setDrawerTarget] = useState<WEB022DrawerTarget | null>(
    null
  );

  const requestSeqRef = useRef(0);

  const identity: CurrentUserIdentity =
    isConnected && userId && identityState.userId === userId
      ? identityState
      : EMPTY_IDENTITY;

  const members = useMemo(
    () =>
      isLiveOrg && organization && snapshot.organizationId === organization.id
        ? snapshot.members
        : [],
    [isLiveOrg, organization, snapshot]
  );

  const invitations = useMemo(
    () =>
      isLiveOrg && organization && snapshot.organizationId === organization.id
        ? snapshot.invitations
        : [],
    [isLiveOrg, organization, snapshot]
  );

  const auditLogs = useMemo(
    () =>
      isLiveOrg && organization && snapshot.organizationId === organization.id
        ? snapshot.auditLogs
        : [],
    [isLiveOrg, organization, snapshot]
  );

  const fetchedAtMs =
    isLiveOrg && organization && snapshot.organizationId === organization.id
      ? snapshot.fetchedAtMs
      : 0;

  // Read-only lookup of the signed-in user's own Auth session identity.
  // Never queries auth.users directly via PostgREST.
  useEffect(() => {
    if (!isConnected || !userId) {
      return;
    }

    let active = true;
    const loadIdentity = async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!active || !user || user.id !== userId) return;
        const rawFullName =
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name.trim()
            : null;
        const appRole =
          typeof user.app_metadata?.role === "string"
            ? user.app_metadata.role
            : null;

        setIdentityState({
          userId: user.id,
          email: user.email ?? null,
          fullName: rawFullName || null,
          appRole,
        });
      } catch {
        // Fallback to UUID-based label cleanly.
      }
    };

    void loadIdentity();
    return () => {
      active = false;
    };
  }, [isConnected, userId]);

  const loadTeamData = useCallback(async () => {
    if (!isLiveOrg || !organization) return;
    const targetOrgId = organization.id;
    const seq = ++requestSeqRef.current;
    setLoadingData(true);
    setLoadError(null);

    try {
      const membersRes = await service.listMembers(targetOrgId);
      if (seq !== requestSeqRef.current) return;

      if (!membersRes.ok) {
        setSnapshot({
          organizationId: targetOrgId,
          members: [],
          invitations: [],
          auditLogs: [],
          fetchedAtMs: Date.now(),
        });
        setLoadError(membersRes.error);
        return;
      }

      // Only Owner / Admin are authorized by RLS to read invitations and audit logs.
      if (isOrgAdminOrOwner) {
        const [invRes, auditRes] = await Promise.all([
          service.listInvitations(targetOrgId),
          service.listMemberAudit(targetOrgId),
        ]);
        if (seq !== requestSeqRef.current) return;

        setSnapshot({
          organizationId: targetOrgId,
          members: membersRes.data,
          invitations: invRes.ok ? invRes.data : [],
          auditLogs: auditRes.ok ? auditRes.data : [],
          fetchedAtMs: Date.now(),
        });
      } else {
        setSnapshot({
          organizationId: targetOrgId,
          members: membersRes.data,
          invitations: [],
          auditLogs: [],
          fetchedAtMs: Date.now(),
        });
      }
    } catch {
      if (seq !== requestSeqRef.current) return;
      setSnapshot({
        organizationId: targetOrgId,
        members: [],
        invitations: [],
        auditLogs: [],
        fetchedAtMs: Date.now(),
      });
      setLoadError("Unable to load organization team data.");
    } finally {
      if (seq === requestSeqRef.current) {
        setLoadingData(false);
      }
    }
  }, [isLiveOrg, organization, isOrgAdminOrOwner, service]);

  useEffect(() => {
    if (!isLiveOrg || !organization) {
      return;
    }

    let active = true;
    const targetOrgId = organization.id;
    const seq = ++requestSeqRef.current;

    const run = async () => {
      setLoadingData(true);
      setLoadError(null);
      try {
        const membersRes = await service.listMembers(targetOrgId);
        if (!active || seq !== requestSeqRef.current) return;

        if (!membersRes.ok) {
          setSnapshot({
            organizationId: targetOrgId,
            members: [],
            invitations: [],
            auditLogs: [],
            fetchedAtMs: Date.now(),
          });
          setLoadError(membersRes.error);
          return;
        }

        if (isOrgAdminOrOwner) {
          const [invRes, auditRes] = await Promise.all([
            service.listInvitations(targetOrgId),
            service.listMemberAudit(targetOrgId),
          ]);
          if (!active || seq !== requestSeqRef.current) return;

          setSnapshot({
            organizationId: targetOrgId,
            members: membersRes.data,
            invitations: invRes.ok ? invRes.data : [],
            auditLogs: auditRes.ok ? auditRes.data : [],
            fetchedAtMs: Date.now(),
          });
        } else {
          setSnapshot({
            organizationId: targetOrgId,
            members: membersRes.data,
            invitations: [],
            auditLogs: [],
            fetchedAtMs: Date.now(),
          });
        }
      } catch {
        if (!active || seq !== requestSeqRef.current) return;
        setSnapshot({
          organizationId: targetOrgId,
          members: [],
          invitations: [],
          auditLogs: [],
          fetchedAtMs: Date.now(),
        });
        setLoadError("Unable to load organization team data.");
      } finally {
        if (active && seq === requestSeqRef.current) {
          setLoadingData(false);
        }
      }
    };

    void run();

    return () => {
      active = false;
      requestSeqRef.current += 1;
    };
  }, [isLiveOrg, organization, isOrgAdminOrOwner, service]);

  const activeMembersCount = useMemo(
    () => members.filter((m) => m.status === "Active").length,
    [members]
  );

  const pendingInvitationsCount = useMemo(
    () => invitations.filter((i) => i.status === "Pending").length,
    [invitations]
  );

  const handleRefresh = async () => {
    await refreshOrgContext(organization?.id);
    await loadTeamData();
  };

  return (
    <div className="web-022-root">
      <div className="web-022-crumb">
        <span>Workspace</span>
        <span>/</span>
        <Link href="/roomvexa/owner/settings" className="hover:underline">
          Settings
        </Link>
        <span>/</span>
        <b>Team members</b>
      </div>

      <div className="web-022-heading">
        <div className="web-022-heading-copy">
          <h1>Team members</h1>
          <p className="web-022-sub">
            {organization
              ? `Manage roles, statuses, and invitations for ${organization.name} (${roleDisplayLabel(orgRole)}).`
              : "Manage organization team memberships, roles, and invitations."}
          </p>
        </div>

        <div className="web-022-heading-actions">
          {organizations.length > 1 && organization && (
            <select
              aria-label="Select organization workspace"
              value={organization.id}
              onChange={(e) => void selectOrganization(e.target.value)}
              className="web-022-btn"
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            className="web-022-btn"
            onClick={() => void handleRefresh()}
            disabled={loadingData || orgLoading}
          >
            <RefreshCw
              className={`h-4 w-4 ${loadingData || orgLoading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>

          {isLiveOrg && isOrgAdminOrOwner && (
            <button
              type="button"
              className="web-022-btn web-022-btn-primary"
              onClick={() => setInviteOpen(true)}
              disabled={!isOrgActive}
              title={
                isOrgActive
                  ? "Invite a team member"
                  : "Organization must be Active to invite members"
              }
            >
              <Plus className="h-4 w-4" />
              <span>Invite member</span>
            </button>
          )}
        </div>
      </div>

      {/* Super Admin separation notice */}
      {identity.appRole === "super_admin" && (
        <div className="web-022-banner web-022-banner--info">
          <Info className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Signed in as Super Admin. Platform-wide controls belong in the{" "}
            <Link href="/roomvexa/admin" className="underline font-semibold">
              Super Admin Console
            </Link>
            ; this page only reflects organizations where your account holds an
            active membership.
          </span>
        </div>
      )}

      {/* Auth / Org context status banners */}
      {orgError && isConnected && (
        <div className="web-022-banner web-022-banner--error" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold m-0">
              Unable to load organization context
            </p>
            <p className="m-0">{orgError}</p>
          </div>
        </div>
      )}

      {!isConnected && !orgLoading && (
        <div className="web-022-banner web-022-banner--warn" role="alert">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Live Supabase organization services are not connected in this
            session. Sign in with an authenticated organization account to view
            and manage real team members.
          </span>
        </div>
      )}

      {isConnected && !orgLoading && !organization && (
        <div className="web-022-banner web-022-banner--warn" role="alert">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            No active organization membership is associated with your account.
            Create an organization in{" "}
            <Link href="/onboarding" className="underline font-semibold">
              Organization Setup
            </Link>{" "}
            or accept a team invitation to access team management.
          </span>
        </div>
      )}

      {organization && !isOrgActive && (
        <div className="web-022-banner web-022-banner--warn" role="alert">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            This organization is currently <strong>{organization.status}</strong>
            . Creating invitations and modifying member roles or statuses are
            disabled by the server while inactive.
          </span>
        </div>
      )}

      {isLiveOrg && !isOrgAdminOrOwner && (
        <div className="web-022-banner web-022-banner--info">
          <Info className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            You have read-only access as{" "}
            <strong>{roleDisplayLabel(orgRole)}</strong>. Only active Owners
            and Admins can invite members, revoke invitations, view pending
            invites, or read audit logs.
          </span>
        </div>
      )}

      {loadError && (
        <div className="web-022-banner web-022-banner--error" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
            <span>{loadError}</span>
            <button
              type="button"
              className="web-022-btn"
              onClick={() => void loadTeamData()}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Four Real Overview KPI Cards */}
      <section className="web-022-kpis" aria-label="Team overview metrics">
        <div className="web-022-kpi">
          <div className="web-022-kpi-label">Total members</div>
          <div className="web-022-kpi-value">
            {isLiveOrg ? members.length : "—"}
          </div>
          <div className="web-022-kpi-foot">
            {organization
              ? `Memberships in ${organization.name}`
              : "Requires active organization"}
          </div>
        </div>

        <div className="web-022-kpi">
          <div className="web-022-kpi-label">Active members</div>
          <div className="web-022-kpi-value">
            {isLiveOrg ? activeMembersCount : "—"}
          </div>
          <div className="web-022-kpi-foot">
            Status = Active in organization
          </div>
        </div>

        <div className="web-022-kpi">
          <div className="web-022-kpi-label">Pending invitations</div>
          <div
            className={
              isLiveOrg && !isOrgAdminOrOwner
                ? "web-022-kpi-value web-022-kpi-value--muted"
                : "web-022-kpi-value"
            }
          >
            {!isLiveOrg
              ? "—"
              : isOrgAdminOrOwner
                ? pendingInvitationsCount
                : "Restricted"}
          </div>
          <div className="web-022-kpi-foot">
            {!isLiveOrg
              ? "Requires active organization"
              : isOrgAdminOrOwner
                ? "Awaiting verified acceptance"
                : "Visible to Owner & Admin only"}
          </div>
        </div>

        <div className="web-022-kpi">
          <div className="web-022-kpi-label">Available seats</div>
          <div className="web-022-kpi-value web-022-kpi-value--muted">
            Not configured
          </div>
          <div className="web-022-kpi-foot">
            Seat quotas are not enforced on current plan tiers
          </div>
        </div>
      </section>

      {/* Members & Invitations Directory Table */}
      <WEB022MembersTable
        key={organization?.id ?? "no-org"}
        members={members}
        invitations={invitations}
        isOrgAdminOrOwner={isOrgAdminOrOwner}
        currentUserId={userId}
        currentUserEmail={identity.email}
        currentUserName={identity.fullName}
        fetchedAtMs={fetchedAtMs}
        loading={orgLoading || loadingData}
        onSelectTarget={setDrawerTarget}
      />

      {/* Lower Informational Grid */}
      <div className="web-022-lower">
        <section
          className="web-022-panel web-022-lower-card"
          aria-label="Roles and access"
        >
          <h3>Roles &amp; access</h3>
          <p>
            Roomvexa enforces four organization-level roles in Supabase.
            Finance, Viewer, and per-property member assignments are not
            implemented in the current schema.
          </p>
          <div className="web-022-roles">
            {ROLE_CARDS.map((card) => (
              <div key={card.role} className="web-022-rolebox">
                <b>{card.role}</b>
                <small>{card.summary}</small>
              </div>
            ))}
          </div>
        </section>

        <section
          className="web-022-panel web-022-lower-card"
          aria-label="Workspace security"
        >
          <h3 className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#1D4ED8] shrink-0" />
            <span>Workspace security</span>
          </h3>
          <p>
            Membership mutations execute through server-side RPCs and Supabase
            RLS policies scoped to your authenticated session.
          </p>
          <ul className="web-022-checklist">
            {SECURITY_CHECKLIST_ITEMS.map((item) => (
              <li key={item}>
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="web-022-note">
            <strong>Current backend gaps:</strong> Property-level member
            authorization and subscription seat-limit enforcement are not
            configured in the database yet.
          </div>
        </section>
      </div>

      {/* Membership Audit History (Owner / Admin only) */}
      {isLiveOrg && isOrgAdminOrOwner && (
        <section
          className="web-022-panel web-022-audit-panel"
          aria-label="Membership audit history"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 m-0">
                <History className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                <span>Membership audit history</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-0">
                Actual records from <code>organization_member_audit</code>{" "}
                (latest 15 events).
              </p>
            </div>
            <span className="text-xs text-slate-500">
              {auditLogs.length} recorded event{auditLogs.length === 1 ? "" : "s"}
            </span>
          </div>

          {auditLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-2 mb-0">
              No membership audit events have been recorded for this
              organization yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {auditLogs.slice(0, 15).map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col gap-1 py-2.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-800">
                        {entry.action}
                      </span>
                      <span className="text-slate-700 font-mono">
                        Actor:{" "}
                        {entry.actedBy === userId
                          ? "You"
                          : shortUuid(entry.actedBy)}
                      </span>
                      {entry.targetUserId && (
                        <span className="text-slate-500 font-mono">
                          · Target: {shortUuid(entry.targetUserId)}
                        </span>
                      )}
                    </div>
                    {(entry.oldRole ||
                      entry.newRole ||
                      entry.oldStatus ||
                      entry.newStatus) && (
                      <p className="text-[11px] text-slate-500 mb-0">
                        {entry.oldRole || entry.newRole
                          ? `Role: ${entry.oldRole ?? "—"} → ${entry.newRole ?? "—"}`
                          : ""}
                        {(entry.oldRole || entry.newRole) &&
                        (entry.oldStatus || entry.newStatus)
                          ? " · "
                          : ""}
                        {entry.oldStatus || entry.newStatus
                          ? `Status: ${entry.oldStatus ?? "—"} → ${entry.newStatus ?? "—"}`
                          : ""}
                      </p>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {formatDateTime(entry.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Invite Member Modal */}
      {organization && (
        <WEB022InviteModal
          key={`invite-${organization.id}`}
          open={inviteOpen}
          onClose={() => setInviteOpen(false)}
          organizationId={organization.id}
          organizationName={organization.name}
          actorRole={orgRole}
          isOrgActive={isOrgActive}
          service={service}
          onInviteCreated={loadTeamData}
        />
      )}

      {/* Member / Invitation Detail & Action Drawer */}
      {organization && (
        <WEB022MemberDrawer
          key={`drawer-${organization.id}`}
          target={drawerTarget}
          onClose={() => setDrawerTarget(null)}
          organizationId={organization.id}
          isOrgActive={isOrgActive}
          actorRole={orgRole}
          actorUserId={userId}
          actorEmail={identity.email}
          actorName={identity.fullName}
          fetchedAtMs={fetchedAtMs}
          service={service}
          onMutated={loadTeamData}
        />
      )}
    </div>
  );
}
