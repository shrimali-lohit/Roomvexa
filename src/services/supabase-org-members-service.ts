import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  InviteOrganizationMemberInput,
  OrgMembersService,
  OrgServiceResult,
  SetMemberStatusInput,
  UpdateMemberRoleInput,
} from "@/services/org-members-service";
import type {
  AcceptInvitationResult,
  AcceptInvitationRpcRow,
  InviteMemberResult,
  InviteMemberRpcRow,
  Organization,
  OrganizationInvitation,
  OrganizationInvitationRow,
  OrganizationMember,
  OrganizationMemberAudit,
  OrganizationMemberAuditRow,
  OrganizationMemberRow,
  OrganizationRow,
} from "@/types/org";

const SAFE_INVITATION_COLUMNS =
  "id, organization_id, email, role, status, invited_by, expires_at, accepted_by, accepted_at, created_at, updated_at";

const ORGANIZATION_COLUMNS =
  "id, name, slug, plan_tier, status, created_by, created_at, updated_at";

const ORGANIZATION_MEMBER_COLUMNS =
  "id, organization_id, user_id, role, status, created_at, updated_at";

const MEMBER_AUDIT_COLUMNS =
  "id, organization_id, invitation_id, member_id, target_user_id, action, old_role, new_role, old_status, new_status, acted_by, created_at";

function mapOrganizationRow(row: OrganizationRow): Organization {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    planTier: row.plan_tier,
    status: row.status,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapOrganizationMemberRow(row: OrganizationMemberRow): OrganizationMember {
  return {
    id: row.id,
    organizationId: row.organization_id,
    userId: row.user_id,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapOrganizationInvitationRow(
  row: OrganizationInvitationRow
): OrganizationInvitation {
  return {
    id: row.id,
    organizationId: row.organization_id,
    email: row.email,
    role: row.role,
    status: row.status,
    invitedBy: row.invited_by,
    expiresAt: row.expires_at,
    acceptedBy: row.accepted_by,
    acceptedAt: row.accepted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapOrganizationMemberAuditRow(
  row: OrganizationMemberAuditRow
): OrganizationMemberAudit {
  return {
    id: row.id,
    organizationId: row.organization_id,
    invitationId: row.invitation_id,
    memberId: row.member_id,
    targetUserId: row.target_user_id,
    action: row.action,
    oldRole: row.old_role,
    newRole: row.new_role,
    oldStatus: row.old_status,
    newStatus: row.new_status,
    actedBy: row.acted_by,
    createdAt: row.created_at,
  };
}

function mapInviteMemberRpcRow(row: InviteMemberRpcRow): InviteMemberResult {
  return {
    invitationId: row.invitation_id,
    organizationId: row.organization_id,
    email: row.email,
    role: row.role,
    status: row.status,
    expiresAt: row.expires_at,
    inviteToken: row.invite_token,
  };
}

function mapAcceptInvitationRpcRow(
  row: AcceptInvitationRpcRow
): AcceptInvitationResult {
  return {
    memberId: row.member_id,
    organizationId: row.organization_id,
    role: row.role,
    status: row.status,
  };
}

interface SupabaseLikeError {
  code?: string | null;
  message?: string | null;
}

function failFromSupabase<T>(error: SupabaseLikeError | null | undefined): OrgServiceResult<T> {
  return {
    ok: false,
    code: error?.code || "SUPABASE_ERROR",
    error: error?.message || "Unexpected Supabase error.",
  };
}

function failUnexpected<T>(err: unknown): OrgServiceResult<T> {
  return {
    ok: false,
    code: "UNEXPECTED_ERROR",
    error: err instanceof Error ? err.message : "Unexpected error.",
  };
}

function extractSingleRow<T>(data: T | T[] | null | undefined): T | null {
  if (Array.isArray(data)) {
    return data[0] ?? null;
  }
  return data ?? null;
}

function notImplemented<T>(operation: string): Promise<OrgServiceResult<T>> {
  return Promise.resolve({
    ok: false,
    code: "NOT_IMPLEMENTED",
    error: `${operation} is not enabled in Phase 3.2C Step 1.`,
  });
}

/**
 * Supabase-backed organization & membership service adapter.
 * Uses RLS-protected table reads and Phase 3.2B SECURITY DEFINER RPCs.
 */
export function createSupabaseOrgMembersService(
  supabase: SupabaseClient
): OrgMembersService {
  return {
    mode: "supabase",

    async listOrganizations() {
      try {
        const { data, error } = await supabase
          .from("organizations")
          .select(ORGANIZATION_COLUMNS)
          .order("created_at", { ascending: true });

        if (error) return failFromSupabase(error);
        const rows = (data ?? []) as OrganizationRow[];
        return { ok: true, data: rows.map(mapOrganizationRow) };
      } catch (err) {
        return failUnexpected(err);
      }
    },

    async createOrganization(name: string, slug: string) {
      try {
        const { data, error } = await supabase.rpc("create_organization", {
          p_name: name,
          p_slug: slug,
        });

        if (error) return failFromSupabase(error);
        const row = extractSingleRow(
          data as OrganizationRow | OrganizationRow[] | null
        );
        if (!row) {
          return {
            ok: false,
            code: "EMPTY_RESULT",
            error: "Organization creation RPC returned no result.",
          };
        }

        return { ok: true, data: mapOrganizationRow(row) };
      } catch (err) {
        return failUnexpected(err);
      }
    },

    async listMembers(organizationId: string) {
      try {
        const { data, error } = await supabase
          .from("organization_members")
          .select(ORGANIZATION_MEMBER_COLUMNS)
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: true });

        if (error) return failFromSupabase(error);
        const rows = (data ?? []) as OrganizationMemberRow[];
        return { ok: true, data: rows.map(mapOrganizationMemberRow) };
      } catch (err) {
        return failUnexpected(err);
      }
    },

    async listInvitations(organizationId: string) {
      try {
        const { data, error } = await supabase
          .from("organization_invitations")
          .select(SAFE_INVITATION_COLUMNS)
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: false });

        if (error) return failFromSupabase(error);
        const rows = (data ?? []) as OrganizationInvitationRow[];
        return { ok: true, data: rows.map(mapOrganizationInvitationRow) };
      } catch (err) {
        return failUnexpected(err);
      }
    },

    async listMemberAudit(organizationId: string) {
      try {
        const { data, error } = await supabase
          .from("organization_member_audit")
          .select(MEMBER_AUDIT_COLUMNS)
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: false });

        if (error) return failFromSupabase(error);
        const rows = (data ?? []) as OrganizationMemberAuditRow[];
        return { ok: true, data: rows.map(mapOrganizationMemberAuditRow) };
      } catch (err) {
        return failUnexpected(err);
      }
    },

    async inviteMember(input: InviteOrganizationMemberInput) {
      try {
        const { data, error } = await supabase.rpc(
          "invite_organization_member",
          {
            p_organization_id: input.organizationId,
            p_email: input.email,
            p_role: input.role,
            p_expires_in_hours: input.expiresInHours ?? 72,
          }
        );

        if (error) return failFromSupabase(error);
        const row = extractSingleRow(
          data as InviteMemberRpcRow | InviteMemberRpcRow[] | null
        );
        if (!row) {
          return {
            ok: false,
            code: "EMPTY_RESULT",
            error: "Invitation RPC returned no result.",
          };
        }

        return { ok: true, data: mapInviteMemberRpcRow(row) };
      } catch (err) {
        return failUnexpected(err);
      }
    },

    async revokeInvitation(organizationId: string, invitationId: string) {
      try {
        const { error } = await supabase.rpc(
          "revoke_organization_invitation",
          {
            p_organization_id: organizationId,
            p_invitation_id: invitationId,
          }
        );

        if (error) return failFromSupabase(error);
        return { ok: true, data: undefined };
      } catch (err) {
        return failUnexpected(err);
      }
    },

    async acceptInvitation(token: string) {
      try {
        const { data, error } = await supabase.rpc(
          "accept_organization_invitation",
          {
            p_token: token,
          }
        );

        if (error) return failFromSupabase(error);
        const row = extractSingleRow(
          data as AcceptInvitationRpcRow | AcceptInvitationRpcRow[] | null
        );
        if (!row) {
          return {
            ok: false,
            code: "EMPTY_RESULT",
            error: "Accept invitation RPC returned no result.",
          };
        }

        return { ok: true, data: mapAcceptInvitationRpcRow(row) };
      } catch (err) {
        return failUnexpected(err);
      }
    },

    async updateMemberRole(input: UpdateMemberRoleInput) {
      try {
        const { data, error } = await supabase.rpc(
          "update_organization_member_role",
          {
            p_organization_id: input.organizationId,
            p_member_id: input.memberId,
            p_new_role: input.newRole,
          }
        );

        if (error) return failFromSupabase(error);
        const row = extractSingleRow(
          data as OrganizationMemberRow | OrganizationMemberRow[] | null
        );
        if (!row) {
          return {
            ok: false,
            code: "EMPTY_RESULT",
            error: "Update member role RPC returned no result.",
          };
        }

        return { ok: true, data: mapOrganizationMemberRow(row) };
      } catch (err) {
        return failUnexpected(err);
      }
    },

    async setMemberStatus(input: SetMemberStatusInput) {
      try {
        const { data, error } = await supabase.rpc(
          "set_organization_member_status",
          {
            p_organization_id: input.organizationId,
            p_member_id: input.memberId,
            p_new_status: input.newStatus,
          }
        );

        if (error) return failFromSupabase(error);
        const row = extractSingleRow(
          data as OrganizationMemberRow | OrganizationMemberRow[] | null
        );
        if (!row) {
          return {
            ok: false,
            code: "EMPTY_RESULT",
            error: "Set member status RPC returned no result.",
          };
        }

        return { ok: true, data: mapOrganizationMemberRow(row) };
      } catch (err) {
        return failUnexpected(err);
      }
    },

    promoteMemberToOwner: () => notImplemented("promoteMemberToOwner"),
    demoteOrDeactivateOwner: () => notImplemented("demoteOrDeactivateOwner"),
    removeOrganizationOwner: () => notImplemented("removeOrganizationOwner"),
    transferOwnership: () => notImplemented("transferOwnership"),
  };
}
