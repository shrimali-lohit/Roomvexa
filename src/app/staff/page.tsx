"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  History,
  Loader2,
  MailPlus,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { useOrgContext } from "@/context/org-context";
import { usePGStore } from "@/context/pg-store";
import { OwnerOnlyGuard } from "@/components/auth/owner-only-guard";
import type { OrgMembersService } from "@/services/org-members-service";
import type {
  InvitationRole,
  InviteMemberResult,
  MemberStatus,
  Organization,
  OrganizationInvitation,
  OrganizationMember,
  OrganizationMemberAudit,
  OrgRole,
} from "@/types/org";
import { StaffMember } from "@/types/pg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";

const PERMISSION_OPTIONS = [
  { id: "collect_rent", label: "Collect Rent" },
  { id: "manage_complaints", label: "Manage Complaints" },
  { id: "manage_enquiries", label: "Manage Enquiries" },
  { id: "add_expense", label: "Add Expense" },
  { id: "view_reports", label: "View Reports" },
];

function StaffForm({
  editing,
  onClose,
}: {
  editing: StaffMember | null;
  onClose: () => void;
}) {
  const { properties, addStaff, updateStaff } = usePGStore();

  const [name, setName] = useState(editing?.name ?? "");
  const [phone, setPhone] = useState(editing?.phone ?? "+91 ");
  const [role, setRole] = useState<StaffMember["role"]>(
    editing?.role ?? "Caretaker"
  );
  const [assignedPropertyIds, setAssignedPropertyIds] = useState<string[]>(
    editing?.assignedPropertyIds ?? (properties[0] ? [properties[0].id] : [])
  );
  const [permissions, setPermissions] = useState<string[]>(
    editing?.permissions ?? ["manage_complaints"]
  );
  const [active, setActive] = useState(editing?.active ?? true);

  const toggleProp = (id: string) =>
    setAssignedPropertyIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );

  const togglePerm = (id: string) =>
    setPermissions((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );

  return (
    <form
      className="space-y-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        const payload = {
          name: name.trim(),
          phone: phone.trim(),
          role,
          assignedPropertyIds,
          permissions,
          active,
        };
        const ok = editing
          ? updateStaff(editing.id, payload)
          : addStaff(payload);
        if (ok) onClose();
      }}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField label="Staff Name" required>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Mahesh Verma"
            required
          />
        </FormField>
        <FormField label="Mobile Number" required>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </FormField>
      </div>

      <FormField label="Role" required>
        <Select
          value={role}
          onChange={(e) => setRole(e.target.value as StaffMember["role"])}
        >
          <option value="Property Manager">Property Manager</option>
          <option value="Caretaker">Caretaker</option>
          <option value="Cook">Cook</option>
          <option value="Security">Security</option>
          <option value="Housekeeping">Housekeeping</option>
        </Select>
      </FormField>

      <div>
        <span className="block text-xs font-medium text-slate-700 mb-1.5">
          Assigned Properties
        </span>
        <div className="flex flex-wrap gap-1.5">
          {properties.map((p) => {
            const selected = assignedPropertyIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleProp(p.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium border cursor-pointer ${
                  selected
                    ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="block text-xs font-medium text-slate-700 mb-1.5">
          Module Permissions
        </span>
        <div className="flex flex-wrap gap-1.5">
          {PERMISSION_OPTIONS.map((perm) => {
            const selected = permissions.includes(perm.id);
            return (
              <button
                key={perm.id}
                type="button"
                onClick={() => togglePerm(perm.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium border cursor-pointer ${
                  selected
                    ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                {perm.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs text-slate-700 pt-1 cursor-pointer">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-[#1D4ED8] accent-[#1D4ED8]"
        />
        Active staff account
      </label>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">{editing ? "Save Changes" : "Add Staff"}</Button>
      </div>
    </form>
  );
}

function LocalStaffManagementSection() {
  const { staff, properties, selectedPropertyId, toggleStaffActive } =
    usePGStore();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [toggleTarget, setToggleTarget] = useState<StaffMember | null>(null);

  const list = staff
    .filter((s) =>
      selectedPropertyId === "all"
        ? true
        : s.assignedPropertyIds.includes(selectedPropertyId)
    )
    .filter((s) =>
      statusFilter === "all"
        ? true
        : statusFilter === "active"
        ? s.active
        : !s.active
    )
    .filter((s) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q)
      );
    });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Staff Management"
        description="Property managers, caretakers, property assignments, and permissions"
        badge={<Badge variant="success">{list.length} Staff</Badge>}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Add Staff
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search staff"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, role, phone..."
            className="pl-9 h-9"
          />
        </div>
        <Select
          aria-label="Filter staff status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 w-full sm:w-40"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="No staff members found"
          description="Add caretakers or property managers and assign them to properties."
          action={
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Add Staff
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => {
            const assignedNames = s.assignedPropertyIds
              .map((id) => properties.find((p) => p.id === id)?.name)
              .filter(Boolean)
              .join(", ");
            return (
              <Card key={s.id} className="flex flex-col justify-between">
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {s.name}
                      </p>
                      <p className="text-xs text-slate-500">{s.role}</p>
                    </div>
                    <Badge variant={s.active ? "success" : "default"}>
                      {s.active ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-600">{s.phone}</p>
                  <p className="text-xs text-slate-500">
                    <strong>Assigned:</strong> {assignedNames || "None"}
                  </p>

                  {s.permissions.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {s.permissions.map((perm) => (
                        <Badge key={perm} variant="info" className="text-[10px]">
                          {perm.replace("_", " ")}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <a
                      href={`tel:${s.phone}`}
                      className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-2 py-1 rounded-lg text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call
                    </a>
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditing(s);
                          setModalOpen(true);
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setToggleTarget(s)}
                      >
                        {s.active ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? `Edit Staff — ${editing.name}` : "Add Staff Member"}
      >
        {modalOpen && (
          <StaffForm
            key={editing?.id ?? "new"}
            editing={editing}
            onClose={() => {
              setModalOpen(false);
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={() => {
          if (toggleTarget) toggleStaffActive(toggleTarget.id);
        }}
        title={toggleTarget?.active ? "Deactivate Staff?" : "Activate Staff?"}
        description={`Are you sure you want to mark ${toggleTarget?.name ?? ""} as ${
          toggleTarget?.active ? "Inactive" : "Active"
        }?`}
        confirmLabel={toggleTarget?.active ? "Deactivate" : "Activate"}
        destructive={Boolean(toggleTarget?.active)}
      />
    </div>
  );
}

export default function StaffPage() {
  return (
    <div className="space-y-5">
      <OwnerOnlyGuard>
        <LocalStaffManagementSection />
      </OwnerOnlyGuard>

      <OrgAccessSection />
    </div>
  );
}

function shortId(id: string | null | undefined): string {
  if (!id) return "—";
  return `${id.slice(0, 8)}…`;
}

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

type PendingMemberMutation =
  | {
      kind: "role";
      member: OrganizationMember;
      nextRole: InvitationRole;
    }
  | {
      kind: "status";
      member: OrganizationMember;
      nextStatus: MemberStatus;
    };

function OrgAccessSection() {
  const {
    isConnected,
    organization,
    role: orgRole,
    userId,
    service,
  } = useOrgContext();

  if (!isConnected || !organization) {
    return null;
  }

  // Keying by organization.id guarantees immediate isolation of members,
  // invitations, audit logs, temporary invite tokens, and open dialogs on switch.
  return (
    <OrgAccessPanel
      key={organization.id}
      organization={organization}
      orgRole={orgRole}
      userId={userId}
      service={service}
    />
  );
}

function OrgAccessPanel({
  organization,
  orgRole,
  userId,
  service,
}: {
  organization: Organization;
  orgRole: OrgRole | null;
  userId: string | null;
  service: OrgMembersService;
}) {
  const { pushToast } = usePGStore();

  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [invitations, setInvitations] = useState<OrganizationInvitation[]>([]);
  const [auditLogs, setAuditLogs] = useState<OrganizationMemberAudit[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<InvitationRole>("caretaker");
  const [inviteExpiryHours, setInviteExpiryHours] = useState<number>(72);
  const [inviteSubmitting, setInviteSubmitting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [createdInvite, setCreatedInvite] =
    useState<InviteMemberResult | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [pendingMutation, setPendingMutation] =
    useState<PendingMemberMutation | null>(null);
  const [mutatingMember, setMutatingMember] = useState(false);

  const [revokeTarget, setRevokeTarget] =
    useState<OrganizationInvitation | null>(null);
  const [revokingInvite, setRevokingInvite] = useState(false);

  const requestSeqRef = useRef<number>(0);

  const isOrgAdminOrOwner = orgRole === "owner" || orgRole === "admin";
  const isOrgOwner = orgRole === "owner";
  const isOrgActive = organization.status === "Active";
  const orgId = organization.id;

  const fetchOrgData = useCallback(async () => {
    const seq = ++requestSeqRef.current;

    setLoading(true);
    setLoadError(null);

    try {
      const membersRes = await service.listMembers(orgId);
      if (seq !== requestSeqRef.current) return;

      if (!membersRes.ok) {
        setMembers([]);
        setInvitations([]);
        setAuditLogs([]);
        setLoadError(membersRes.error);
        return;
      }
      setMembers(membersRes.data);

      if (isOrgAdminOrOwner) {
        const [invRes, auditRes] = await Promise.all([
          service.listInvitations(orgId),
          service.listMemberAudit(orgId),
        ]);
        if (seq !== requestSeqRef.current) return;

        if (!invRes.ok) {
          setInvitations([]);
          setLoadError(invRes.error);
        } else {
          setInvitations(invRes.data);
        }

        if (auditRes.ok) {
          setAuditLogs(auditRes.data);
        } else {
          setAuditLogs([]);
        }
      } else {
        setInvitations([]);
        setAuditLogs([]);
      }
    } catch {
      if (seq !== requestSeqRef.current) return;
      setMembers([]);
      setInvitations([]);
      setAuditLogs([]);
      setLoadError("Unable to load organization access data.");
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [isOrgAdminOrOwner, orgId, service]);

  useEffect(() => {
    let active = true;
    const seq = ++requestSeqRef.current;

    const load = async () => {
      try {
        const membersRes = await service.listMembers(orgId);
        if (!active || seq !== requestSeqRef.current) return;

        if (!membersRes.ok) {
          setMembers([]);
          setInvitations([]);
          setAuditLogs([]);
          setLoadError(membersRes.error);
          setLoading(false);
          return;
        }
        setMembers(membersRes.data);
        setLoadError(null);

        if (isOrgAdminOrOwner) {
          const [invRes, auditRes] = await Promise.all([
            service.listInvitations(orgId),
            service.listMemberAudit(orgId),
          ]);
          if (!active || seq !== requestSeqRef.current) return;

          if (!invRes.ok) {
            setInvitations([]);
            setLoadError(invRes.error);
          } else {
            setInvitations(invRes.data);
          }

          if (auditRes.ok) {
            setAuditLogs(auditRes.data);
          } else {
            setAuditLogs([]);
          }
        } else {
          setInvitations([]);
          setAuditLogs([]);
        }
      } catch {
        if (!active || seq !== requestSeqRef.current) return;
        setMembers([]);
        setInvitations([]);
        setAuditLogs([]);
        setLoadError("Unable to load organization access data.");
      } finally {
        if (active && seq === requestSeqRef.current) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
      requestSeqRef.current += 1;
      setCreatedInvite(null);
    };
  }, [isOrgAdminOrOwner, orgId, service]);

  const closeInviteModal = () => {
    setInviteModalOpen(false);
    setInviteEmail("");
    setInviteRole("caretaker");
    setInviteExpiryHours(72);
    setInviteError(null);
    setCreatedInvite(null);
    setCopiedLink(false);
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId || inviteSubmitting || !isOrgAdminOrOwner || !isOrgActive) {
      return;
    }

    const normalizedEmail = inviteEmail.trim().toLowerCase();
    if (!normalizedEmail) {
      setInviteError("Please enter an email address.");
      return;
    }

    setInviteSubmitting(true);
    setInviteError(null);

    try {
      const res = await service.inviteMember({
        organizationId: orgId,
        email: normalizedEmail,
        role: inviteRole,
        expiresInHours: inviteExpiryHours,
      });

      if (!res.ok) {
        setInviteError(res.error);
        return;
      }

      setCreatedInvite(res.data);
      setCopiedLink(false);
      pushToast({
        title: "Invitation created",
        description: `Invite link ready for ${res.data.email}. Copy it now — it is shown only once.`,
        variant: "success",
      });
      await fetchOrgData();
    } catch {
      setInviteError("Unable to create invitation. Please try again.");
    } finally {
      setInviteSubmitting(false);
    }
  };

  const handleCopyInviteLink = async () => {
    if (!createdInvite || typeof window === "undefined") return;
    const acceptUrl = `${window.location.origin}/accept-invite?token=${encodeURIComponent(createdInvite.inviteToken)}`;
    try {
      await navigator.clipboard.writeText(acceptUrl);
      setCopiedLink(true);
      pushToast({
        title: "Invite link copied",
        description: "Share this link directly with the invited member.",
        variant: "success",
      });
    } catch {
      pushToast({
        title: "Copy failed",
        description: "Please select and copy the invite link manually.",
        variant: "warning",
      });
    }
  };

  const handleConfirmMemberMutation = async () => {
    if (!orgId || !pendingMutation || mutatingMember) return;

    setMutatingMember(true);
    try {
      if (pendingMutation.kind === "role") {
        const res = await service.updateMemberRole({
          organizationId: orgId,
          memberId: pendingMutation.member.id,
          newRole: pendingMutation.nextRole,
        });
        if (!res.ok) {
          pushToast({
            title: "Role update failed",
            description: res.error,
            variant: "error",
          });
          return;
        }
        pushToast({
          title: "Member role updated",
          description: `Updated role to ${res.data.role}.`,
          variant: "success",
        });
      } else {
        const res = await service.setMemberStatus({
          organizationId: orgId,
          memberId: pendingMutation.member.id,
          newStatus: pendingMutation.nextStatus,
        });
        if (!res.ok) {
          pushToast({
            title: "Status update failed",
            description: res.error,
            variant: "error",
          });
          return;
        }
        pushToast({
          title: "Member status updated",
          description: `Updated status to ${res.data.status}.`,
          variant: "success",
        });
      }
      await fetchOrgData();
    } finally {
      setMutatingMember(false);
      setPendingMutation(null);
    }
  };

  const handleConfirmRevoke = async () => {
    if (!orgId || !revokeTarget || revokingInvite) return;

    setRevokingInvite(true);
    try {
      const res = await service.revokeInvitation(orgId, revokeTarget.id);
      if (!res.ok) {
        pushToast({
          title: "Revoke failed",
          description: res.error,
          variant: "error",
        });
        return;
      }
      pushToast({
        title: "Invitation revoked",
        description: `Revoked pending invitation for ${revokeTarget.email}.`,
        variant: "success",
      });
      await fetchOrgData();
    } finally {
      setRevokingInvite(false);
      setRevokeTarget(null);
    }
  };

  const inviteAcceptUrl =
    createdInvite && typeof window !== "undefined"
      ? `${window.location.origin}/accept-invite?token=${encodeURIComponent(createdInvite.inviteToken)}`
      : "";

  const pendingInvitations = invitations.filter((i) => i.status === "Pending");

  return (
    <div className="space-y-4 pt-4 border-t border-slate-200">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Organization Access &amp; Invitations
            </h2>
            <Badge variant={isOrgActive ? "success" : "warning"}>
              {organization.name} ({organization.status})
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Server-enforced organization RBAC members, invitations, and audit
            history.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void fetchOrgData()}
            disabled={loading}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          {isOrgAdminOrOwner && (
            <Button
              type="button"
              size="sm"
              disabled={!isOrgActive}
              onClick={() => {
                setCreatedInvite(null);
                setInviteError(null);
                setInviteModalOpen(true);
              }}
            >
              <MailPlus className="h-4 w-4" />
              Invite Member
            </Button>
          )}
        </div>
      </div>

      {!isOrgActive && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-semibold">
              Organization is {organization.status}
            </p>
            <p className="mt-0.5 text-amber-800">
              New invitations, role updates, and member status changes are
              disabled while this organization is not Active. Pending
              invitations can still be revoked.
            </p>
          </div>
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
        >
          {loadError}
        </div>
      )}

      {/* Organization Members */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#1D4ED8]" />
              <h3 className="text-sm font-semibold text-slate-900">
                Organization Members ({members.length})
              </h3>
            </div>
            {orgRole && (
              <Badge variant="info" className="capitalize">
                Your role: {orgRole}
              </Badge>
            )}
          </div>

          {loading && members.length === 0 ? (
            <div className="flex items-center gap-2 py-4 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#1D4ED8]" />
              Loading organization members...
            </div>
          ) : members.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">
              No organization members found.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {members.map((member) => {
                const isSelf = member.userId === userId;
                const isTargetOwner = member.role === "owner";
                const canManageTarget =
                  isOrgAdminOrOwner &&
                  isOrgActive &&
                  !isSelf &&
                  !isTargetOwner &&
                  !(orgRole === "admin" && member.role === "admin");

                return (
                  <div
                    key={member.id}
                    className="flex flex-col gap-2 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-900 font-mono">
                          User {shortId(member.userId)}
                        </span>
                        {isSelf && <Badge variant="emerald">You</Badge>}
                        <Badge variant="info" className="capitalize">
                          {member.role}
                        </Badge>
                        <Badge
                          variant={
                            member.status === "Active"
                              ? "success"
                              : member.status === "Suspended"
                              ? "warning"
                              : "default"
                          }
                        >
                          {member.status}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Joined {formatDateTime(member.createdAt)}
                      </p>
                    </div>

                    {canManageTarget && (
                      <div className="flex flex-wrap items-center gap-2">
                        <Select
                          aria-label={`Change role for ${shortId(member.userId)}`}
                          value={member.role}
                          disabled={mutatingMember}
                          onChange={(e) => {
                            const nextRole = e.target.value as InvitationRole;
                            if (nextRole !== member.role) {
                              setPendingMutation({
                                kind: "role",
                                member,
                                nextRole,
                              });
                            }
                          }}
                          className="h-8 w-32 text-xs"
                        >
                          {isOrgOwner && <option value="admin">admin</option>}
                          <option value="manager">manager</option>
                          <option value="caretaker">caretaker</option>
                        </Select>

                        {member.status !== "Active" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={mutatingMember}
                            onClick={() =>
                              setPendingMutation({
                                kind: "status",
                                member,
                                nextStatus: "Active",
                              })
                            }
                          >
                            Activate
                          </Button>
                        ) : (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={mutatingMember}
                              onClick={() =>
                                setPendingMutation({
                                  kind: "status",
                                  member,
                                  nextStatus: "Suspended",
                                })
                              }
                            >
                              Suspend
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={mutatingMember}
                              onClick={() =>
                                setPendingMutation({
                                  kind: "status",
                                  member,
                                  nextStatus: "Inactive",
                                })
                              }
                            >
                              Deactivate
                            </Button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invitations (Owner / Admin only) */}
      {isOrgAdminOrOwner && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Invitations ({pendingInvitations.length} pending)
                </h3>
              </div>
            </div>

            {invitations.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                No invitations sent for this organization yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {invitations.map((inv) => {
                  const canRevoke =
                    inv.status === "Pending" &&
                    !(orgRole === "admin" && inv.role === "admin");

                  return (
                    <div
                      key={inv.id}
                      className="flex flex-col gap-2 py-2.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-slate-900">
                            {inv.email}
                          </span>
                          <Badge variant="info" className="capitalize">
                            {inv.role}
                          </Badge>
                          <Badge
                            variant={
                              inv.status === "Accepted"
                                ? "success"
                                : inv.status === "Pending"
                                ? "warning"
                                : "default"
                            }
                          >
                            {inv.status}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Expires {formatDateTime(inv.expiresAt)}
                        </p>
                      </div>

                      {canRevoke && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={revokingInvite}
                          onClick={() => setRevokeTarget(inv)}
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Member Audit History (Owner / Admin only) */}
      {isOrgAdminOrOwner && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#1D4ED8]" />
              <h3 className="text-sm font-semibold text-slate-900">
                Member Audit History
              </h3>
            </div>

            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                No membership audit events recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {auditLogs.slice(0, 15).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-col gap-1 py-2 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="default">{entry.action}</Badge>
                        <span className="text-slate-700 font-mono">
                          Actor: {entry.actedBy === userId ? "You" : shortId(entry.actedBy)}
                        </span>
                        {entry.targetUserId && (
                          <span className="text-slate-500 font-mono">
                            • Target: {shortId(entry.targetUserId)}
                          </span>
                        )}
                      </div>
                      {(entry.oldRole ||
                        entry.newRole ||
                        entry.oldStatus ||
                        entry.newStatus) && (
                        <p className="text-[11px] text-slate-500">
                          {entry.oldRole || entry.newRole
                            ? `Role: ${entry.oldRole ?? "—"} → ${entry.newRole ?? "—"}`
                            : ""}
                          {(entry.oldRole || entry.newRole) &&
                          (entry.oldStatus || entry.newStatus)
                            ? " • "
                            : ""}
                          {entry.oldStatus || entry.newStatus
                            ? `Status: ${entry.oldStatus ?? "—"} → ${entry.newStatus ?? "—"}`
                            : ""}
                        </p>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {formatDateTime(entry.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Invite Member Modal */}
      <Modal
        open={inviteModalOpen}
        onClose={closeInviteModal}
        title="Invite Organization Member"
        description={`Send an invitation to join ${organization.name}.`}
      >
        {createdInvite ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 space-y-1">
              <p className="font-semibold">
                Invitation created for {createdInvite.email}
              </p>
              <p className="text-emerald-800">
                Copy and share this invite link now. For security, the token is
                shown only once and cannot be retrieved after closing.
              </p>
            </div>

            <FormField label="One-Time Accept Invite Link">
              <div className="flex gap-2">
                <Input
                  readOnly
                  value={inviteAcceptUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void handleCopyInviteLink()}
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </FormField>

            <div className="flex justify-end">
              <Button type="button" onClick={closeInviteModal}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreateInvite} className="space-y-4">
            {inviteError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
              >
                {inviteError}
              </div>
            )}

            <FormField label="Email Address" required>
              <Input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="staff@example.com"
                disabled={inviteSubmitting}
                required
              />
            </FormField>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Organization Role" required>
                <Select
                  value={inviteRole}
                  onChange={(e) =>
                    setInviteRole(e.target.value as InvitationRole)
                  }
                  disabled={inviteSubmitting}
                >
                  {isOrgOwner && <option value="admin">Admin</option>}
                  <option value="manager">Manager</option>
                  <option value="caretaker">Caretaker</option>
                </Select>
              </FormField>

              <FormField label="Expires In" required>
                <Select
                  value={String(inviteExpiryHours)}
                  onChange={(e) => setInviteExpiryHours(Number(e.target.value))}
                  disabled={inviteSubmitting}
                >
                  <option value="24">24 hours</option>
                  <option value="72">3 days (72h)</option>
                  <option value="168">7 days</option>
                  <option value="720">30 days</option>
                </Select>
              </FormField>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeInviteModal}
                disabled={inviteSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={inviteSubmitting}>
                {inviteSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Invite...
                  </>
                ) : (
                  "Create Invitation"
                )}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Confirm Member Role / Status Mutation */}
      <ConfirmDialog
        open={Boolean(pendingMutation)}
        onClose={() => setPendingMutation(null)}
        onConfirm={() => void handleConfirmMemberMutation()}
        title={
          pendingMutation?.kind === "role"
            ? "Update Member Role?"
            : "Update Member Status?"
        }
        description={
          pendingMutation?.kind === "role"
            ? `Change role for User ${shortId(pendingMutation.member.userId)} from ${pendingMutation.member.role} to ${pendingMutation.nextRole}?`
            : `Change status for User ${shortId(pendingMutation?.member.userId)} from ${pendingMutation?.member.status ?? ""} to ${pendingMutation?.nextStatus ?? ""}?`
        }
        confirmLabel="Confirm"
        destructive={
          pendingMutation?.kind === "status" &&
          pendingMutation.nextStatus !== "Active"
        }
      />

      {/* Confirm Revoke Invitation */}
      <ConfirmDialog
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        onConfirm={() => void handleConfirmRevoke()}
        title="Revoke Pending Invitation?"
        description={`Revoke the pending invitation for ${revokeTarget?.email ?? ""}? They will no longer be able to accept it.`}
        confirmLabel="Revoke Invitation"
        destructive
      />
    </div>
  );
}
