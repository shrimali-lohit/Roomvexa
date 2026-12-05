export type OrgRole = "owner" | "admin" | "manager" | "caretaker";

export type MemberStatus = "Active" | "Inactive" | "Suspended";

export type PlanTier = "basic" | "smart" | "ai_pro";

export type OrganizationStatus = "Active" | "Suspended" | "Archived";

export type InvitationRole = Exclude<OrgRole, "owner">;

export type InvitationStatus = "Pending" | "Accepted" | "Revoked" | "Expired";

export type MemberAuditAction =
  | "Invited"
  | "InviteRevoked"
  | "InviteAccepted"
  | "RoleChanged"
  | "StatusChanged"
  | "Removed";

export interface Organization {
  id: string;
  name: string;
  slug: string;
  planTier: PlanTier;
  status: OrganizationStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: OrgRole;
  status: MemberStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * Safe client-side projection of `public.organization_invitations`.
 * `token_hash` is intentionally excluded at both the SQL column-grant layer and TypeScript layer.
 */
export interface OrganizationInvitation {
  id: string;
  organizationId: string;
  email: string;
  role: InvitationRole;
  status: InvitationStatus;
  invitedBy: string;
  expiresAt: string;
  acceptedBy: string | null;
  acceptedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InviteMemberResult {
  invitationId: string;
  organizationId: string;
  email: string;
  role: InvitationRole;
  status: InvitationStatus;
  expiresAt: string;
  inviteToken: string;
}

export interface AcceptInvitationResult {
  memberId: string;
  organizationId: string;
  role: OrgRole;
  status: MemberStatus;
}

export interface OrganizationMemberAudit {
  id: string;
  organizationId: string;
  invitationId: string | null;
  memberId: string | null;
  targetUserId: string | null;
  action: MemberAuditAction;
  oldRole: OrgRole | null;
  newRole: OrgRole | null;
  oldStatus: MemberStatus | null;
  newStatus: MemberStatus | null;
  actedBy: string;
  createdAt: string;
}

export interface OrganizationOwnershipAudit {
  id: string;
  organizationId: string;
  previousOwnerMemberId: string;
  newOwnerMemberId: string;
  transferredBy: string;
  reason: string | null;
  transferredAt: string;
}

export interface OrganizationRow {
  id: string;
  name: string;
  slug: string;
  plan_tier: PlanTier;
  status: OrganizationStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface OrganizationMemberRow {
  id: string;
  organization_id: string;
  user_id: string;
  role: OrgRole;
  status: MemberStatus;
  created_at: string;
  updated_at: string;
}

/**
 * Safe database row projection for `public.organization_invitations`.
 * `token_hash` is intentionally excluded.
 */
export interface OrganizationInvitationRow {
  id: string;
  organization_id: string;
  email: string;
  role: InvitationRole;
  status: InvitationStatus;
  invited_by: string;
  expires_at: string;
  accepted_by: string | null;
  accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrganizationMemberAuditRow {
  id: string;
  organization_id: string;
  invitation_id: string | null;
  member_id: string | null;
  target_user_id: string | null;
  action: MemberAuditAction;
  old_role: OrgRole | null;
  new_role: OrgRole | null;
  old_status: MemberStatus | null;
  new_status: MemberStatus | null;
  acted_by: string;
  created_at: string;
}

export interface InviteMemberRpcRow {
  invitation_id: string;
  organization_id: string;
  email: string;
  role: InvitationRole;
  status: InvitationStatus;
  expires_at: string;
  invite_token: string;
}

export interface AcceptInvitationRpcRow {
  member_id: string;
  organization_id: string;
  role: OrgRole;
  status: MemberStatus;
}
