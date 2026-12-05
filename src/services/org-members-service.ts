import {
  AcceptInvitationResult,
  InvitationRole,
  InviteMemberResult,
  MemberStatus,
  Organization,
  OrganizationInvitation,
  OrganizationMember,
  OrganizationMemberAudit,
  OrganizationOwnershipAudit,
} from "@/types/org";

export type OrgServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; error: string };

export interface InviteOrganizationMemberInput {
  organizationId: string;
  email: string;
  role: InvitationRole;
  expiresInHours?: number;
}

export interface UpdateMemberRoleInput {
  organizationId: string;
  memberId: string;
  newRole: InvitationRole;
}

export interface SetMemberStatusInput {
  organizationId: string;
  memberId: string;
  newStatus: MemberStatus;
}

export interface OrgMembersService {
  readonly mode: "disconnected" | "supabase";

  listOrganizations(): Promise<OrgServiceResult<Organization[]>>;
  createOrganization(name: string, slug: string): Promise<OrgServiceResult<Organization>>;

  listMembers(organizationId: string): Promise<OrgServiceResult<OrganizationMember[]>>;
  listInvitations(organizationId: string): Promise<OrgServiceResult<OrganizationInvitation[]>>;
  listMemberAudit(organizationId: string): Promise<OrgServiceResult<OrganizationMemberAudit[]>>;

  inviteMember(input: InviteOrganizationMemberInput): Promise<OrgServiceResult<InviteMemberResult>>;
  revokeInvitation(organizationId: string, invitationId: string): Promise<OrgServiceResult<void>>;
  acceptInvitation(token: string): Promise<OrgServiceResult<AcceptInvitationResult>>;

  updateMemberRole(input: UpdateMemberRoleInput): Promise<OrgServiceResult<OrganizationMember>>;
  setMemberStatus(input: SetMemberStatusInput): Promise<OrgServiceResult<OrganizationMember>>;

  promoteMemberToOwner(organizationId: string, memberId: string): Promise<OrgServiceResult<OrganizationMember>>;
  demoteOrDeactivateOwner(
    organizationId: string,
    ownerMemberId: string,
    newRole?: OrganizationMember["role"],
    newStatus?: MemberStatus
  ): Promise<OrgServiceResult<OrganizationMember>>;
  removeOrganizationOwner(organizationId: string, ownerMemberId: string): Promise<OrgServiceResult<void>>;
  transferOwnership(
    organizationId: string,
    newOwnerMemberId: string,
    reason?: string
  ): Promise<OrgServiceResult<OrganizationOwnershipAudit>>;
}

function notConnected<T>(): Promise<OrgServiceResult<T>> {
  return Promise.resolve({
    ok: false,
    code: "NOT_CONNECTED",
    error: "Organization backend is not connected in this phase.",
  });
}

/**
 * Safe disconnected service implementation for Phase 3.2C foundation.
 * Performs no network or Supabase Auth calls.
 */
export function createDisconnectedOrgMembersService(): OrgMembersService {
  return {
    mode: "disconnected",
    listOrganizations: () => notConnected(),
    createOrganization: () => notConnected(),
    listMembers: () => notConnected(),
    listInvitations: () => notConnected(),
    listMemberAudit: () => notConnected(),
    inviteMember: () => notConnected(),
    revokeInvitation: () => notConnected(),
    acceptInvitation: () => notConnected(),
    updateMemberRole: () => notConnected(),
    setMemberStatus: () => notConnected(),
    promoteMemberToOwner: () => notConnected(),
    demoteOrDeactivateOwner: () => notConnected(),
    removeOrganizationOwner: () => notConnected(),
    transferOwnership: () => notConnected(),
  };
}

export const disconnectedOrgMembersService = createDisconnectedOrgMembersService();
