"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  Copy,
  Info,
  Loader2,
  Mail,
  Plus,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useOrgContext } from "@/context/org-context";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import type { MockStaff } from "@/lib/roomvexa-mock";
import type {
  InvitationRole,
  InviteMemberResult,
  MemberStatus,
  OrganizationInvitation,
  OrganizationMember,
  OrgRole,
} from "@/types/org";
import { cn } from "@/lib/utils";
import {
  RvBadge,
  RvButton,
  RvDrawer,
  RvEmptyState,
  RvInput,
  RvModal,
  RvSelect,
} from "@/components/roomvexa/ui";

const ROLE_LABELS: Record<OrgRole, string> = {
  owner: "Owner",
  admin: "Admin",
  manager: "Property Manager",
  caretaker: "Caretaker",
};

const ROLE_PERMISSIONS_SUMMARY: Record<OrgRole, string[]> = {
  owner: [
    "Full organization ownership & billing",
    "Invite members, assign roles & suspend access",
    "Manage properties, residents, payments & maintenance",
  ],
  admin: [
    "Invite managers & caretakers",
    "Update non-owner roles & membership status",
    "Manage properties, residents, payments & maintenance",
  ],
  manager: [
    "Manage assigned properties, rooms & residents",
    "Track rent payments & maintenance tickets",
  ],
  caretaker: [
    "Handle day-to-day maintenance & resident support",
    "View assigned property schedules",
  ],
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function statusPillClasses(status: string): string {
  if (status === "Active") {
    return "bg-emerald-100 text-emerald-700";
  }
  if (status === "Pending") {
    return "bg-amber-100 text-amber-800";
  }
  return "bg-slate-100 text-slate-600";
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "\u2014";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

type DetailTarget =
  | { kind: "member"; member: OrganizationMember }
  | { kind: "invitation"; invitation: OrganizationInvitation }
  | { kind: "demo"; staff: MockStaff };

export default function RoomvexaStaffPage() {
  const {
    isConnected,
    organization,
    role: orgRole,
    userId,
    loading: orgLoading,
    error: orgError,
    service,
  } = useOrgContext();
  const { properties, staffList } = useRoomvexa();

  const isLiveOrg = Boolean(isConnected && organization);
  const isOrgAdminOrOwner = orgRole === "owner" || orgRole === "admin";
  const isOrgActive = organization?.status === "Active";

  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [invitations, setInvitations] = useState<OrganizationInvitation[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<InvitationRole>("caretaker");
  const [inviteSubmitting, setInviteSubmitting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [createdInvite, setCreatedInvite] =
    useState<InviteMemberResult | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  const [detailTarget, setDetailTarget] = useState<DetailTarget | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignMemberId, setAssignMemberId] = useState<string>("");
  const [assignRole, setAssignRole] = useState<InvitationRole>("caretaker");
  const [assignStatus, setAssignStatus] = useState<MemberStatus>("Active");
  const [assignSubmitting, setAssignSubmitting] = useState(false);
  const [assignFeedback, setAssignFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const requestSeqRef = useRef(0);

  const loadOrgStaff = useCallback(async () => {
    if (!isLiveOrg || !organization) return;
    const seq = ++requestSeqRef.current;
    setLoadingList(true);
    setLoadError(null);
    try {
      const membersRes = await service.listMembers(organization.id);
      if (seq !== requestSeqRef.current) return;
      if (!membersRes.ok) {
        setMembers([]);
        setInvitations([]);
        setLoadError(membersRes.error);
        return;
      }
      setMembers(membersRes.data);

      if (isOrgAdminOrOwner) {
        const invRes = await service.listInvitations(organization.id);
        if (seq !== requestSeqRef.current) return;
        if (invRes.ok) {
          setInvitations(
            invRes.data.filter((inv) => inv.status === "Pending")
          );
        } else {
          setInvitations([]);
        }
      } else {
        setInvitations([]);
      }
    } catch {
      if (seq !== requestSeqRef.current) return;
      setMembers([]);
      setInvitations([]);
      setLoadError("Unable to load organization members.");
    } finally {
      if (seq === requestSeqRef.current) {
        setLoadingList(false);
      }
    }
  }, [isLiveOrg, organization, isOrgAdminOrOwner, service]);

  useEffect(() => {
    if (!isLiveOrg || !organization) return;
    let active = true;
    const seq = ++requestSeqRef.current;

    const load = async () => {
      try {
        const membersRes = await service.listMembers(organization.id);
        if (!active || seq !== requestSeqRef.current) return;
        if (!membersRes.ok) {
          setMembers([]);
          setInvitations([]);
          setLoadError(membersRes.error);
          setLoadingList(false);
          return;
        }
        setMembers(membersRes.data);
        setLoadError(null);

        if (isOrgAdminOrOwner) {
          const invRes = await service.listInvitations(organization.id);
          if (!active || seq !== requestSeqRef.current) return;
          if (invRes.ok) {
            setInvitations(
              invRes.data.filter((inv) => inv.status === "Pending")
            );
          } else {
            setInvitations([]);
          }
        } else {
          setInvitations([]);
        }
      } catch {
        if (!active || seq !== requestSeqRef.current) return;
        setMembers([]);
        setInvitations([]);
        setLoadError("Unable to load organization members.");
      } finally {
        if (active && seq === requestSeqRef.current) {
          setLoadingList(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [isLiveOrg, organization, isOrgAdminOrOwner, service]);

  const editableMembers = useMemo(
    () =>
      members.filter((m) => m.role !== "owner" && m.userId !== userId),
    [members, userId]
  );

  const openAssignDrawer = () => {
    setAssignFeedback(null);
    const first = editableMembers[0];
    if (first) {
      setAssignMemberId(first.id);
      setAssignRole(
        first.role === "owner" ? "caretaker" : (first.role as InvitationRole)
      );
      setAssignStatus(first.status);
    } else {
      setAssignMemberId("");
    }
    setAssignOpen(true);
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLiveOrg || !organization || !isOrgAdminOrOwner || !isOrgActive) {
      return;
    }
    const cleanEmail = inviteEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setInviteError("Please enter a valid email address.");
      return;
    }

    setInviteSubmitting(true);
    setInviteError(null);
    const res = await service.inviteMember({
      organizationId: organization.id,
      email: cleanEmail,
      role: inviteRole,
      expiresInHours: 72,
    });
    setInviteSubmitting(false);

    if (!res.ok) {
      setInviteError(res.error);
      return;
    }

    setCreatedInvite(res.data);
    setInviteEmail("");
    await loadOrgStaff();
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !isLiveOrg ||
      !organization ||
      !isOrgAdminOrOwner ||
      !isOrgActive ||
      !assignMemberId
    ) {
      return;
    }
    const target = members.find((m) => m.id === assignMemberId);
    if (!target || target.role === "owner" || target.userId === userId) {
      setAssignFeedback({
        tone: "error",
        message: "Selected member cannot be modified.",
      });
      return;
    }

    setAssignSubmitting(true);
    setAssignFeedback(null);

    if (target.role !== assignRole) {
      const roleRes = await service.updateMemberRole({
        organizationId: organization.id,
        memberId: target.id,
        newRole: assignRole,
      });
      if (!roleRes.ok) {
        setAssignSubmitting(false);
        setAssignFeedback({ tone: "error", message: roleRes.error });
        return;
      }
    }

    if (target.status !== assignStatus) {
      const statusRes = await service.setMemberStatus({
        organizationId: organization.id,
        memberId: target.id,
        newStatus: assignStatus,
      });
      if (!statusRes.ok) {
        setAssignSubmitting(false);
        setAssignFeedback({ tone: "error", message: statusRes.error });
        return;
      }
    }

    await loadOrgStaff();
    setAssignSubmitting(false);
    setAssignFeedback({
      tone: "success",
      message: "Organization role and status updated.",
    });
  };

  const handleRevokeInvitation = async (invitationId: string) => {
    if (!isLiveOrg || !organization || !isOrgAdminOrOwner || !isOrgActive) {
      return;
    }
    const res = await service.revokeInvitation(organization.id, invitationId);
    if (res.ok) {
      setDetailTarget(null);
      await loadOrgStaff();
    }
  };

  const showLoading = orgLoading || (isLiveOrg && loadingList);

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 truncate">
              Staff &amp; Permissions
            </h1>
            <RvBadge tone={isLiveOrg ? "success" : "neutral"}>
              {isLiveOrg ? "Live Org" : "Demo Data"}
            </RvBadge>
          </div>
          <button
            type="button"
            aria-label="Add or invite staff"
            onClick={() => {
              setInviteError(null);
              setCreatedInvite(null);
              setInviteOpen(true);
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-white shadow-2xs transition-colors hover:bg-[#1E40AF] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Context / Error State */}
        {orgError && isConnected && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <span>{orgError}</span>
          </div>
        )}

        {loadError && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <span>{loadError}</span>
            <RvButton size="sm" variant="outline" onClick={loadOrgStaff}>
              Retry
            </RvButton>
          </div>
        )}

        {/* Staff List */}
        {showLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#1D4ED8]" />
            <span>Loading staff members...</span>
          </div>
        ) : isLiveOrg ? (
          members.length === 0 && invitations.length === 0 ? (
            <RvEmptyState
              icon={UserCheck}
              title="No staff members yet"
              description="Invite managers or caretakers to collaborate on this organization."
            />
          ) : (
            <div className="space-y-2.5">
              {members.map((member) => {
                const isSelf = member.userId === userId;
                const displayName = isSelf
                  ? "You (Current Member)"
                  : `Member ${member.userId.slice(0, 8)}`;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => setDetailTarget({ kind: "member", member })}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 text-left shadow-2xs transition-colors hover:border-[#BFDBFE] hover:bg-[#EFF6FF] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-sm font-bold text-[#1D4ED8]">
                        {getInitials(ROLE_LABELS[member.role])}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {displayName}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {ROLE_LABELS[member.role]}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-3 py-1 text-xs font-semibold",
                        statusPillClasses(member.status)
                      )}
                    >
                      {member.status}
                    </span>
                  </button>
                );
              })}

              {invitations.map((inv) => (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() =>
                    setDetailTarget({ kind: "invitation", invitation: inv })
                  }
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 text-left shadow-2xs transition-colors hover:border-[#BFDBFE] hover:bg-[#EFF6FF] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-sm font-bold text-amber-700">
                      {getInitials(inv.email)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {inv.email}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {ROLE_LABELS[inv.role]}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-3 py-1 text-xs font-semibold",
                      statusPillClasses(inv.status)
                    )}
                  >
                    {inv.status}
                  </span>
                </button>
              ))}
            </div>
          )
        ) : staffList.length === 0 ? (
          <RvEmptyState
            icon={UserCheck}
            title="No staff records"
            description="Sign in to an organization or load demo preview data."
          />
        ) : (
          <div className="space-y-2.5">
            {staffList.map((staff) => (
              <button
                key={staff.id}
                type="button"
                onClick={() => setDetailTarget({ kind: "demo", staff })}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 text-left shadow-2xs transition-colors hover:border-[#BFDBFE] hover:bg-[#EFF6FF] cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-sm font-bold text-[#1D4ED8]">
                    {getInitials(staff.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {staff.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {staff.role}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1 text-xs font-semibold",
                    statusPillClasses(staff.active ? "Active" : "Inactive")
                  )}
                >
                  {staff.active ? "Active" : "Inactive"}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Assign Permissions Full-Width Button */}
        <RvButton
          type="button"
          variant="outline"
          onClick={openAssignDrawer}
          className="h-11 w-full rounded-xl border-[#BFDBFE] bg-[#EFF6FF] text-sm font-semibold text-[#1E293B] hover:bg-[#EFF6FF]"
        >
          Assign Permissions
        </RvButton>
      </div>

      {/* Add / Invite Staff Modal */}
      <RvModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Staff Member"
      >
        {!isLiveOrg ? (
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
              <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
              <p>
                Staff invitations require an authenticated Supabase session and
                active organization context. Sign in as an organization Owner or
                Admin to invite members.
              </p>
            </div>
            <div className="flex justify-end">
              <RvButton
                size="sm"
                variant="outline"
                onClick={() => setInviteOpen(false)}
              >
                Close
              </RvButton>
            </div>
          </div>
        ) : !isOrgAdminOrOwner || !isOrgActive ? (
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
              <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
              <p>
                Only active organization Owners or Admins can send member
                invitations.
              </p>
            </div>
            <div className="flex justify-end">
              <RvButton
                size="sm"
                variant="outline"
                onClick={() => setInviteOpen(false)}
              >
                Close
              </RvButton>
            </div>
          </div>
        ) : createdInvite ? (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
              <p className="font-semibold">
                Invitation created for {createdInvite.email}
              </p>
              <p className="mt-1">
                Role: {ROLE_LABELS[createdInvite.role]} &middot; Expires{" "}
                {formatDate(createdInvite.expiresAt)}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="font-semibold text-slate-700">
                Invite Token (Share securely)
              </p>
              <div className="flex items-center gap-2">
                <RvInput
                  readOnly
                  value={createdInvite.inviteToken}
                  aria-label="Invitation token"
                />
                <RvButton
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    void navigator.clipboard?.writeText(
                      createdInvite.inviteToken
                    );
                    setCopiedToken(true);
                  }}
                >
                  {copiedToken ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </RvButton>
              </div>
            </div>
            <div className="flex justify-end">
              <RvButton size="sm" onClick={() => setInviteOpen(false)}>
                Done
              </RvButton>
            </div>
          </div>
        ) : (
          <form className="space-y-3 text-xs" onSubmit={handleInviteSubmit}>
            {inviteError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-rose-800">
                {inviteError}
              </div>
            )}
            <div className="space-y-1.5">
              <label
                htmlFor="invite-email"
                className="block font-semibold text-slate-700"
              >
                Email Address
              </label>
              <RvInput
                id="invite-email"
                type="email"
                placeholder="staff@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="invite-role"
                className="block font-semibold text-slate-700"
              >
                Role
              </label>
              <RvSelect
                id="invite-role"
                value={inviteRole}
                onChange={(e) =>
                  setInviteRole(e.target.value as InvitationRole)
                }
              >
                <option value="caretaker">Caretaker</option>
                <option value="manager">Property Manager</option>
                <option value="admin">Admin</option>
              </RvSelect>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <RvButton
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setInviteOpen(false)}
              >
                Cancel
              </RvButton>
              <RvButton
                type="submit"
                size="sm"
                disabled={inviteSubmitting}
                className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
              >
                {inviteSubmitting ? "Sending..." : "Create Invitation"}
              </RvButton>
            </div>
          </form>
        )}
      </RvModal>

      {/* Staff Details Drawer */}
      <RvDrawer
        open={detailTarget !== null}
        onClose={() => setDetailTarget(null)}
        title="Staff Details"
      >
        {detailTarget?.kind === "member" && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {detailTarget.member.userId === userId
                    ? "You (Current Member)"
                    : `Member ${detailTarget.member.userId.slice(0, 8)}`}
                </p>
                <p className="text-slate-500">
                  {ROLE_LABELS[detailTarget.member.role]}
                </p>
              </div>
              <span
                className={cn(
                  "rounded-full px-3 py-1 font-semibold",
                  statusPillClasses(detailTarget.member.status)
                )}
              >
                {detailTarget.member.status}
              </span>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="flex items-center gap-2 text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Joined: {formatDate(detailTarget.member.createdAt)}
              </p>
              <p className="flex items-center gap-2 text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Last updated: {formatDate(detailTarget.member.updatedAt)}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="font-semibold text-slate-800">Role Permissions</p>
              <ul className="list-disc pl-4 space-y-1 text-slate-600">
                {ROLE_PERMISSIONS_SUMMARY[detailTarget.member.role].map(
                  (perm) => (
                    <li key={perm}>{perm}</li>
                  )
                )}
              </ul>
            </div>
          </div>
        )}

        {detailTarget?.kind === "invitation" && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {detailTarget.invitation.email}
                </p>
                <p className="text-slate-500">
                  {ROLE_LABELS[detailTarget.invitation.role]}
                </p>
              </div>
              <span
                className={cn(
                  "rounded-full px-3 py-1 font-semibold",
                  statusPillClasses(detailTarget.invitation.status)
                )}
              >
                {detailTarget.invitation.status}
              </span>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="flex items-center gap-2 text-slate-700">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                Invited: {formatDate(detailTarget.invitation.createdAt)}
              </p>
              <p className="flex items-center gap-2 text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Expires: {formatDate(detailTarget.invitation.expiresAt)}
              </p>
            </div>

            {isOrgAdminOrOwner && isOrgActive && (
              <RvButton
                size="sm"
                variant="danger"
                onClick={() =>
                  handleRevokeInvitation(detailTarget.invitation.id)
                }
              >
                Revoke Invitation
              </RvButton>
            )}
          </div>
        )}

        {detailTarget?.kind === "demo" && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {detailTarget.staff.name}
                </p>
                <p className="text-slate-500">{detailTarget.staff.role}</p>
              </div>
              <span
                className={cn(
                  "rounded-full px-3 py-1 font-semibold",
                  statusPillClasses(
                    detailTarget.staff.active ? "Active" : "Inactive"
                  )
                )}
              >
                {detailTarget.staff.active ? "Active" : "Inactive"}
              </span>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="flex items-center gap-2 text-slate-700">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {detailTarget.staff.email}
              </p>
              <p className="text-slate-700">
                Assigned Properties:{" "}
                {properties
                  .filter((p) =>
                    detailTarget.staff.assignedPropertyIds.includes(p.id)
                  )
                  .map((p) => p.name)
                  .join(", ") || "None"}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="font-semibold text-slate-800">
                Demo Permissions Overview
              </p>
              <ul className="space-y-1 text-slate-600">
                <li>
                  Manage Residents:{" "}
                  {detailTarget.staff.permissions.manageResidents ? "Yes" : "No"}
                </li>
                <li>
                  Collect Rent:{" "}
                  {detailTarget.staff.permissions.collectRent ? "Yes" : "No"}
                </li>
                <li>
                  Handle Maintenance:{" "}
                  {detailTarget.staff.permissions.handleMaintenance
                    ? "Yes"
                    : "No"}
                </li>
                <li>
                  View Reports:{" "}
                  {detailTarget.staff.permissions.viewReports ? "Yes" : "No"}
                </li>
              </ul>
            </div>
          </div>
        )}
      </RvDrawer>

      {/* Assign Permissions Drawer */}
      <RvDrawer
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Assign Permissions"
      >
        <div className="space-y-4 text-xs">
          {!isLiveOrg ? (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
              <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
              <p>
                Live RBAC role assignment is unavailable in demo mode. Sign in
                and select an organization to modify roles and membership
                status.
              </p>
            </div>
          ) : !isOrgAdminOrOwner || !isOrgActive ? (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
              <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
              <p>
                Only active organization Owners or Admins can assign roles or
                change membership status.
              </p>
            </div>
          ) : editableMembers.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-600">
              No non-owner staff members are available to update in{" "}
              <span className="font-semibold">{organization?.name}</span>.
            </div>
          ) : (
            <form className="space-y-3" onSubmit={handleAssignSubmit}>
              {assignFeedback && (
                <div
                  className={cn(
                    "rounded-xl border p-2.5",
                    assignFeedback.tone === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  )}
                >
                  {assignFeedback.message}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="assign-member-select"
                  className="block font-semibold text-slate-700"
                >
                  Staff Member
                </label>
                <RvSelect
                  id="assign-member-select"
                  value={assignMemberId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setAssignMemberId(nextId);
                    const found = editableMembers.find((m) => m.id === nextId);
                    if (found) {
                      setAssignRole(
                        found.role === "owner"
                          ? "caretaker"
                          : (found.role as InvitationRole)
                      );
                      setAssignStatus(found.status);
                    }
                  }}
                >
                  {editableMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      Member {m.userId.slice(0, 8)} ({ROLE_LABELS[m.role]})
                    </option>
                  ))}
                </RvSelect>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="assign-role-select"
                    className="block font-semibold text-slate-700"
                  >
                    Role
                  </label>
                  <RvSelect
                    id="assign-role-select"
                    value={assignRole}
                    onChange={(e) =>
                      setAssignRole(e.target.value as InvitationRole)
                    }
                  >
                    <option value="caretaker">Caretaker</option>
                    <option value="manager">Property Manager</option>
                    <option value="admin">Admin</option>
                  </RvSelect>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="assign-status-select"
                    className="block font-semibold text-slate-700"
                  >
                    Status
                  </label>
                  <RvSelect
                    id="assign-status-select"
                    value={assignStatus}
                    onChange={(e) =>
                      setAssignStatus(e.target.value as MemberStatus)
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                    <option value="Inactive">Inactive</option>
                  </RvSelect>
                </div>
              </div>

              <RvButton
                type="submit"
                size="sm"
                disabled={assignSubmitting}
                className="w-full h-10 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
              >
                {assignSubmitting ? "Saving..." : "Save Role & Status"}
              </RvButton>
            </form>
          )}

          {/* Role Definitions Reference */}
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <p className="flex items-center gap-1.5 font-semibold text-slate-800">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Organization Role Permissions
            </p>
            {(Object.keys(ROLE_PERMISSIONS_SUMMARY) as OrgRole[]).map((r) => (
              <div
                key={r}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 space-y-1"
              >
                <p className="font-semibold text-slate-900">{ROLE_LABELS[r]}</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                  {ROLE_PERMISSIONS_SUMMARY[r].map((perm) => (
                    <li key={perm}>{perm}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </RvDrawer>
    </div>
  );
}
