"use client";

import React, { useState } from "react";
import { AlertCircle, Check, Copy, Info, Loader2, ShieldCheck } from "lucide-react";
import { RvModal } from "@/components/roomvexa/ui";
import type { OrgMembersService } from "@/services/org-members-service";
import type { InvitationRole, InviteMemberResult, OrgRole } from "@/types/org";

interface WEB022InviteModalProps {
  open: boolean;
  onClose: () => void;
  organizationId: string;
  organizationName: string;
  actorRole: OrgRole | null;
  isOrgActive: boolean;
  service: OrgMembersService;
  onInviteCreated: () => Promise<void>;
}

const ROLE_LABELS: Record<InvitationRole, string> = {
  admin: "Admin",
  manager: "Property Manager",
  caretaker: "Caretaker",
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function WEB022InviteModal({
  open,
  onClose,
  organizationId,
  organizationName,
  actorRole,
  isOrgActive,
  service,
  onInviteCreated,
}: WEB022InviteModalProps) {
  const canInvite =
    (actorRole === "owner" || actorRole === "admin") && isOrgActive;
  const isOwner = actorRole === "owner";

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InvitationRole>("manager");
  const [expiresInHours, setExpiresInHours] = useState<number>(72);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdInvite, setCreatedInvite] =
    useState<InviteMemberResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleClose = () => {
    setEmail("");
    setRole("manager");
    setExpiresInHours(72);
    setError(null);
    setCreatedInvite(null);
    setCopied(false);
    onClose();
  };

  const allowedRoles: InvitationRole[] = isOwner
    ? ["admin", "manager", "caretaker"]
    : ["manager", "caretaker"];

  const safeSelectedRole: InvitationRole = allowedRoles.includes(role)
    ? role
    : "manager";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canInvite || submitting) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid work email address.");
      return;
    }

    if (!allowedRoles.includes(safeSelectedRole)) {
      setError("Your current role cannot assign the selected invitation role.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const result = await service.inviteMember({
        organizationId,
        email: cleanEmail,
        role: safeSelectedRole,
        expiresInHours,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setCreatedInvite(result.data);
      setCopied(false);
      setEmail("");
      await onInviteCreated();
    } catch {
      setError("Unable to create invitation right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const acceptUrl =
    createdInvite && typeof window !== "undefined"
      ? `${window.location.origin}/accept-invite?token=${encodeURIComponent(createdInvite.inviteToken)}`
      : "";

  const handleCopy = async () => {
    if (!acceptUrl) return;
    try {
      await navigator.clipboard.writeText(acceptUrl);
      setCopied(true);
    } catch {
      setError("Clipboard copy failed. Please select and copy the link manually.");
    }
  };

  return (
    <RvModal
      open={open}
      onClose={handleClose}
      title="Invite a team member"
      description={`Create a single-use invitation link for ${organizationName}.`}
    >
      {!canInvite ? (
        <div className="space-y-4 text-xs">
          <div className="web-022-banner web-022-banner--warn" role="alert">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              {isOrgActive
                ? "Only active organization Owners or Admins can invite team members."
                : "Invitations are disabled while this organization is not Active."}
            </span>
          </div>
          <div className="flex justify-end">
            <button type="button" className="web-022-btn" onClick={handleClose}>
              Close
            </button>
          </div>
        </div>
      ) : createdInvite ? (
        <div className="space-y-4 text-xs">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-950 space-y-1.5">
            <p className="font-semibold text-sm">
              Invitation link created for {createdInvite.email}
            </p>
            <p>
              Assigned role:{" "}
              <strong>{ROLE_LABELS[createdInvite.role]}</strong> · Expires{" "}
              {formatDate(createdInvite.expiresAt)}
            </p>
            <p className="text-emerald-900">
              No automatic email was sent. Copy and share this link directly
              with your colleague — for security, the token is displayed once
              and cannot be retrieved after closing.
            </p>
          </div>

          <div className="web-022-field">
            <label htmlFor="web022-accept-link">
              One-Time Acceptance Link
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="web022-accept-link"
                readOnly
                value={acceptUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="font-mono text-xs"
              />
              <button
                type="button"
                className="web-022-btn shrink-0"
                onClick={() => void handleCopy()}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy link
                  </>
                )}
              </button>
            </div>
            <p className="web-022-hint">
              The invited user must sign in or verify their account using{" "}
              <strong>{createdInvite.email}</strong> on{" "}
              <code>/accept-invite</code>.
            </p>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              className="web-022-btn web-022-btn-primary"
              onClick={handleClose}
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {error && (
            <div className="web-022-banner web-022-banner--error" role="alert">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="web-022-field">
            <label htmlFor="web022-invite-email">Work email</label>
            <input
              id="web022-invite-email"
              type="email"
              placeholder="colleague@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="web-022-field mb-0">
              <label htmlFor="web022-invite-role">Role</label>
              <select
                id="web022-invite-role"
                value={safeSelectedRole}
                onChange={(e) => setRole(e.target.value as InvitationRole)}
                disabled={submitting}
              >
                {allowedRoles.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>

            <div className="web-022-field mb-0">
              <label htmlFor="web022-invite-expiry">Expires in</label>
              <select
                id="web022-invite-expiry"
                value={String(expiresInHours)}
                onChange={(e) => setExpiresInHours(Number(e.target.value))}
                disabled={submitting}
              >
                <option value="24">24 hours</option>
                <option value="72">3 days (72h)</option>
                <option value="168">7 days</option>
                <option value="720">30 days</option>
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 space-y-1">
            <p className="flex items-center gap-1.5 font-semibold text-slate-800">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8] shrink-0" />
              Current Backend Scope
            </p>
            <p>
              Invitations apply organization-wide and generate a one-time link
              for manual sharing. Automated email delivery, invitee full-name
              metadata, personal notes, and per-property scoping are not
              connected yet.
            </p>
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button
              type="button"
              className="web-022-btn"
              onClick={handleClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="web-022-btn web-022-btn-primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating link...
                </>
              ) : (
                "Create invitation link"
              )}
            </button>
          </div>
        </form>
      )}
    </RvModal>
  );
}
