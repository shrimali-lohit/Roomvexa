"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Calendar,
  Info,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { RvDrawer } from "@/components/roomvexa/ui";
import type { OrgMembersService } from "@/services/org-members-service";
import type {
  InvitationRole,
  MemberStatus,
  OrganizationInvitation,
  OrganizationMember,
  OrgRole,
} from "@/types/org";

export type WEB022DrawerTarget =
  | { kind: "member"; member: OrganizationMember }
  | { kind: "invitation"; invitation: OrganizationInvitation };

interface WEB022MemberDrawerProps {
  target: WEB022DrawerTarget | null;
  onClose: () => void;
  organizationId: string;
  isOrgActive: boolean;
  actorRole: OrgRole | null;
  actorUserId: string | null;
  actorEmail: string | null;
  actorName: string | null;
  fetchedAtMs: number;
  service: OrgMembersService;
  onMutated: () => Promise<void>;
}

const ROLE_LABELS: Record<OrgRole, string> = {
  owner: "Owner",
  admin: "Admin",
  manager: "Property Manager",
  caretaker: "Caretaker",
};

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function WEB022MemberDrawer(props: WEB022MemberDrawerProps) {
  const { target, onClose } = props;
  const drawerKey =
    target?.kind === "member"
      ? `member-${target.member.id}-${target.member.role}-${target.member.status}`
      : target?.kind === "invitation"
        ? `invite-${target.invitation.id}-${target.invitation.status}`
        : "closed";

  return (
    <RvDrawer
      open={target !== null}
      onClose={onClose}
      title={
        target?.kind === "invitation" ? "Invitation Details" : "Member Details"
      }
    >
      {target && <WEB022MemberDrawerBody key={drawerKey} {...props} target={target} />}
    </RvDrawer>
  );
}

function WEB022MemberDrawerBody({
  target,
  onClose,
  organizationId,
  isOrgActive,
  actorRole,
  actorUserId,
  actorEmail,
  actorName,
  fetchedAtMs,
  service,
  onMutated,
}: Omit<WEB022MemberDrawerProps, "target"> & { target: WEB022DrawerTarget }) {
  const [selectedRole, setSelectedRole] = useState<InvitationRole>(() =>
    target.kind === "member"
      ? target.member.role === "owner"
        ? "admin"
        : (target.member.role as InvitationRole)
      : "caretaker"
  );
  const [selectedStatus, setSelectedStatus] = useState<MemberStatus>(() =>
    target.kind === "member" ? target.member.status : "Active"
  );
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const isOrgAdminOrOwner = actorRole === "owner" || actorRole === "admin";
  const isOwner = actorRole === "owner";

  const renderMemberView = (member: OrganizationMember) => {
    const isSelf = Boolean(actorUserId && member.userId === actorUserId);
    const isTargetOwner = member.role === "owner";
    const isAdminBlockedTarget =
      actorRole === "admin" && member.role === "admin";

    const canManage =
      isOrgAdminOrOwner &&
      isOrgActive &&
      !isSelf &&
      !isTargetOwner &&
      !isAdminBlockedTarget;

    const editableRoles: InvitationRole[] = isOwner
      ? ["admin", "manager", "caretaker"]
      : ["manager", "caretaker"];

    const hasPendingChange =
      selectedRole !== member.role || selectedStatus !== member.status;

    const handleSaveMember = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!canManage || submitting || !hasPendingChange) return;

      setSubmitting(true);
      setFeedback(null);

      try {
        if (selectedRole !== member.role) {
          const roleRes = await service.updateMemberRole({
            organizationId,
            memberId: member.id,
            newRole: selectedRole,
          });
          if (!roleRes.ok) {
            setFeedback({ tone: "error", message: roleRes.error });
            return;
          }
        }

        if (selectedStatus !== member.status) {
          const statusRes = await service.setMemberStatus({
            organizationId,
            memberId: member.id,
            newStatus: selectedStatus,
          });
          if (!statusRes.ok) {
            setFeedback({ tone: "error", message: statusRes.error });
            return;
          }
        }

        await onMutated();
        setFeedback({
          tone: "success",
          message: "Member role and status updated in Supabase.",
        });
      } catch {
        setFeedback({
          tone: "error",
          message: "Unable to update membership right now.",
        });
      } finally {
        setSubmitting(false);
      }
    };

    const displayName = isSelf
      ? actorName || "You (Current Member)"
      : `Member ${member.userId.slice(0, 8)}`;

    const restrictionReason = !isOrgAdminOrOwner
      ? "Read-only access: only active Owners or Admins can modify roles or statuses."
      : !isOrgActive
        ? "Membership changes are disabled because this organization is not Active."
        : isSelf
          ? "Users cannot modify their own role or membership status."
          : isTargetOwner
            ? "Owner memberships are protected. Role changes, deactivation, removal, and ownership transfer are disabled on this page."
            : isAdminBlockedTarget
              ? "Only an active Organization Owner can update another Admin."
              : null;

    return (
      <div className="space-y-4 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 break-words">
                {displayName}
              </p>
              <p className="text-slate-500 break-all">
                {isSelf && actorEmail
                  ? actorEmail
                  : `User ID: ${member.userId}`}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
              {ROLE_LABELS[member.role]}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1.5 pt-2 border-t border-slate-200/80 text-slate-600">
            <p className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Status</span>
              <strong className="text-slate-900">{member.status}</strong>
            </p>
            <p className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Property Access</span>
              <strong className="text-slate-900">
                Organization-wide access
              </strong>
            </p>
            <p className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Joined</span>
              <span>{formatDateTime(member.createdAt)}</span>
            </p>
            <p className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Updated</span>
              <span>{formatDateTime(member.updatedAt)}</span>
            </p>
          </div>
        </div>

        {!isSelf && (
          <div className="web-022-banner web-022-banner--info mb-0">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Colleague names, emails, and last-active timestamps are not
              exposed by the current backend directory API.
            </span>
          </div>
        )}

        {feedback && (
          <div
            role="alert"
            className={
              feedback.tone === "success"
                ? "rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900"
                : "web-022-banner web-022-banner--error mb-0"
            }
          >
            {feedback.message}
          </div>
        )}

        {canManage ? (
          <form onSubmit={handleSaveMember} className="space-y-3 border-t border-slate-100 pt-3">
            <p className="font-semibold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
              Manage Role &amp; Status
            </p>

            <div className="web-022-field mb-0">
              <label htmlFor="web022-edit-role">Organization role</label>
              <select
                id="web022-edit-role"
                value={selectedRole}
                onChange={(e) =>
                  setSelectedRole(e.target.value as InvitationRole)
                }
                disabled={submitting}
              >
                {editableRoles.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>

            <div className="web-022-field mb-0">
              <label htmlFor="web022-edit-status">Membership status</label>
              <select
                id="web022-edit-status"
                value={selectedStatus}
                onChange={(e) =>
                  setSelectedStatus(e.target.value as MemberStatus)
                }
                disabled={submitting}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting || !hasPendingChange}
              className="web-022-btn web-022-btn-primary w-full"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving changes...
                </>
              ) : (
                "Save role & status"
              )}
            </button>
          </form>
        ) : (
          restrictionReason && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-600 flex items-start gap-2">
              <Lock className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
              <span>{restrictionReason}</span>
            </div>
          )
        )}

        <div className="space-y-2 border-t border-slate-100 pt-3">
          <p className="font-semibold text-slate-800">
            Unavailable Operations (Deferred Backend Scope)
          </p>
          <div className="space-y-2">
            <button
              type="button"
              disabled
              className="web-022-btn w-full justify-between"
            >
              <span>Edit property-level access</span>
              <span className="text-[11px] text-slate-400">Not available</span>
            </button>
            <p className="text-[11px] text-slate-500">
              Organization-wide access only. Per-property access assignment is
              not stored or enforced in the backend yet.
            </p>

            <button
              type="button"
              disabled
              className="web-022-btn web-022-btn-danger w-full justify-between"
            >
              <span>Remove member</span>
              <span className="text-[11px]">Disabled</span>
            </button>
            <p className="text-[11px] text-slate-500">
              Audited non-owner member removal RPC is not implemented yet. Use{" "}
              <strong>Inactive</strong> or <strong>Suspended</strong> status to
              revoke access while preserving audit history.
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderInvitationView = (invitation: OrganizationInvitation) => {
    const isPending = invitation.status === "Pending";
    const isPastExpiry =
      fetchedAtMs > 0 &&
      new Date(invitation.expiresAt).getTime() <= fetchedAtMs;
    const canRevoke =
      isOrgAdminOrOwner &&
      isPending &&
      !(actorRole === "admin" && invitation.role === "admin");

    const handleRevoke = async () => {
      if (!canRevoke || submitting) return;
      setSubmitting(true);
      setFeedback(null);
      try {
        const res = await service.revokeInvitation(
          organizationId,
          invitation.id
        );
        if (!res.ok) {
          setFeedback({ tone: "error", message: res.error });
          return;
        }
        await onMutated();
        onClose();
      } catch {
        setFeedback({
          tone: "error",
          message: "Unable to revoke this invitation right now.",
        });
      } finally {
        setSubmitting(false);
        setConfirmRevoke(false);
      }
    };

    return (
      <div className="space-y-4 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 break-all">
                {invitation.email}
              </p>
              <p className="text-slate-500">{ROLE_LABELS[invitation.role]}</p>
            </div>
            <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
              {invitation.status}
            </span>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-200/80 text-slate-600">
            <p className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>Sent: {formatDateTime(invitation.createdAt)}</span>
            </p>
            <p className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>
                Expires: {formatDateTime(invitation.expiresAt)}
                {isPending && isPastExpiry ? " (Past expiry)" : ""}
              </span>
            </p>
            {invitation.acceptedAt && (
              <p className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Accepted: {formatDateTime(invitation.acceptedAt)}</span>
              </p>
            )}
          </div>
        </div>

        {feedback && (
          <div className="web-022-banner web-022-banner--error mb-0" role="alert">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="space-y-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            disabled
            className="web-022-btn w-full justify-between"
          >
            <span>Resend invitation</span>
            <span className="text-[11px] text-slate-400">Disabled</span>
          </button>
          <p className="text-[11px] text-slate-500">
            Resending invitations and automated email delivery are not enabled.
            Invitation tokens are hashed with SHA-256 and cannot be retrieved
            after creation; revoke a pending invite and create a new one if
            needed.
          </p>
        </div>

        {canRevoke ? (
          <div className="border-t border-slate-100 pt-3 space-y-2.5">
            {!confirmRevoke ? (
              <button
                type="button"
                className="web-022-btn web-022-btn-danger w-full"
                onClick={() => setConfirmRevoke(true)}
                disabled={submitting}
              >
                Revoke invitation
              </button>
            ) : (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 space-y-2.5">
                <p className="font-semibold text-rose-900">
                  Revoke pending invitation for {invitation.email}?
                </p>
                <p className="text-rose-800">
                  This action marks the invitation Revoked and prevents the link
                  from being accepted.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="web-022-btn flex-1"
                    onClick={() => setConfirmRevoke(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="web-022-btn web-022-btn-danger flex-1"
                    onClick={() => void handleRevoke()}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Revoking...
                      </>
                    ) : (
                      "Confirm revoke"
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          isPending &&
          actorRole === "admin" &&
          invitation.role === "admin" && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-600 flex items-start gap-2">
              <Lock className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
              <span>
                Only an active Organization Owner can revoke an Admin
                invitation.
              </span>
            </div>
          )
        )}
      </div>
    );
  };

  return (
    <>
      {target.kind === "member" && renderMemberView(target.member)}
      {target.kind === "invitation" && renderInvitationView(target.invitation)}
    </>
  );
}
