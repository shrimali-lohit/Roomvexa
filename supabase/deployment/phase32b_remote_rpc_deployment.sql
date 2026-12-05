-- ============================================================================
-- Roomvexa Phase 3.2B — Remote RPC Deployment Script
-- ============================================================================
-- PRE-DEPLOYMENT WARNING:
--   1. Target Prerequisites: Phase 3.2A (organizations, organization_members,
--      owner RPCs) and Phase 3.2B schema objects (public.organization_invitations,
--      public.organization_member_audit, indexes, triggers, and RLS policies)
--      MUST already exist on the target database before running this script.
--   2. Scope: This file deploys ONLY the 5 Phase 3.2B RPC functions and their
--      REVOKE/GRANT EXECUTE permissions. It does NOT create tables, indexes,
--      triggers, RLS policies, or Phase 3.2A RPCs.
--   3. Sources:
--      - Functions 1-4: supabase/migrations/20261126070000_phase32b_001_member_invitations_and_audit.sql
--      - Function 5:    supabase/migrations/20261126071000_phase32b_002_fix_accept_invitation_ambiguity.sql
--   4. Safety: Runs atomically inside BEGIN ... COMMIT. Verify the target
--      Supabase project and run in a controlled deployment window.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. public.invite_organization_member(uuid, text, text, integer)
--    Source: 20261126070000_phase32b_001_member_invitations_and_audit.sql
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.invite_organization_member(
  p_organization_id uuid,
  p_email text,
  p_role text,
  p_expires_in_hours integer DEFAULT 72
)
RETURNS TABLE (
  invitation_id uuid,
  organization_id uuid,
  email text,
  role text,
  status text,
  expires_at timestamptz,
  invite_token text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_email text;
  v_org_status text;
  v_caller_role text;
  v_raw_token text;
  v_token_hash text;
  v_expires_at timestamptz;
  v_inv public.organization_invitations;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF p_organization_id IS NULL THEN
    RAISE EXCEPTION 'Organization ID is required'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  v_email := lower(btrim(COALESCE(p_email, '')));
  IF char_length(v_email) < 3 OR char_length(v_email) > 320 OR position('@' IN v_email) <= 1 THEN
    RAISE EXCEPTION 'Invalid email address'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  IF p_role IS NULL OR p_role NOT IN ('admin', 'manager', 'caretaker') THEN
    RAISE EXCEPTION 'Invalid invitation role: %', COALESCE(p_role, '<NULL>')
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  IF p_expires_in_hours IS NULL OR p_expires_in_hours < 1 OR p_expires_in_hours > 720 THEN
    RAISE EXCEPTION 'Expiry hours must be between 1 and 720'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  -- Global lock order: 1) organizations, 2) organization_invitations, 3) organization_members
  SELECT o.status INTO v_org_status FROM public.organizations o WHERE o.id = p_organization_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Organization % not found', p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;
  IF v_org_status <> 'Active' THEN
    RAISE EXCEPTION 'Organization % is not active', p_organization_id
      USING ERRCODE = 'check_violation';
  END IF;

  PERFORM id FROM public.organization_invitations
  WHERE public.organization_invitations.organization_id = p_organization_id
  ORDER BY id ASC
  FOR UPDATE;

  PERFORM id FROM public.organization_members
  WHERE public.organization_members.organization_id = p_organization_id
  ORDER BY id ASC
  FOR UPDATE;

  SELECT m.role INTO v_caller_role
  FROM public.organization_members m
  WHERE m.organization_id = p_organization_id
    AND m.user_id = v_uid
    AND m.status = 'Active'
    AND m.role IN ('owner', 'admin');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Only an active organization owner or admin may invite members'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF v_caller_role = 'admin' AND p_role = 'admin' THEN
    RAISE EXCEPTION 'Only an organization owner may invite an admin'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.organization_members m
    JOIN auth.users u ON u.id = m.user_id
    WHERE m.organization_id = p_organization_id
      AND m.status = 'Active'
      AND lower(btrim(COALESCE(u.email, ''))) = v_email
  ) THEN
    RAISE EXCEPTION 'User with this email is already an active member of the organization'
      USING ERRCODE = 'unique_violation';
  END IF;

  -- Mark any expired pending invitation as Expired before checking duplicate pending invite
  UPDATE public.organization_invitations oi
  SET status = 'Expired'
  WHERE oi.organization_id = p_organization_id
    AND oi.email = v_email
    AND oi.status = 'Pending'
    AND oi.expires_at <= pg_catalog.now();

  IF EXISTS (
    SELECT 1
    FROM public.organization_invitations oi
    WHERE oi.organization_id = p_organization_id
      AND oi.email = v_email
      AND oi.status = 'Pending'
  ) THEN
    RAISE EXCEPTION 'An active pending invitation already exists for this email'
      USING ERRCODE = 'unique_violation';
  END IF;

  v_raw_token := encode(gen_random_bytes(32), 'hex');
  v_token_hash := encode(digest(v_raw_token, 'sha256'), 'hex');
  v_expires_at := pg_catalog.now() + make_interval(hours => p_expires_in_hours);

  INSERT INTO public.organization_invitations (
    organization_id,
    email,
    role,
    token_hash,
    status,
    invited_by,
    expires_at
  )
  VALUES (
    p_organization_id,
    v_email,
    p_role,
    v_token_hash,
    'Pending',
    v_uid,
    v_expires_at
  )
  RETURNING * INTO v_inv;

  INSERT INTO public.organization_member_audit (
    organization_id,
    invitation_id,
    action,
    new_role,
    acted_by
  )
  VALUES (
    p_organization_id,
    v_inv.id,
    'Invited',
    v_inv.role,
    v_uid
  );

  RETURN QUERY
  SELECT
    v_inv.id,
    v_inv.organization_id,
    v_inv.email,
    v_inv.role,
    v_inv.status,
    v_inv.expires_at,
    v_raw_token;
END;
$$;

REVOKE ALL ON FUNCTION public.invite_organization_member(uuid, text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.invite_organization_member(uuid, text, text, integer) TO authenticated;

-- ----------------------------------------------------------------------------
-- 2. public.revoke_organization_invitation(uuid, uuid)
--    Source: 20261126070000_phase32b_001_member_invitations_and_audit.sql
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.revoke_organization_invitation(
  p_organization_id uuid,
  p_invitation_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_caller_role text;
  v_inv public.organization_invitations;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF p_organization_id IS NULL OR p_invitation_id IS NULL THEN
    RAISE EXCEPTION 'Organization ID and invitation ID are required'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  -- Global lock order: 1) organizations, 2) organization_invitations
  PERFORM id FROM public.organizations WHERE id = p_organization_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Organization % not found', p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  SELECT * INTO v_inv
  FROM public.organization_invitations
  WHERE id = p_invitation_id
    AND organization_id = p_organization_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invitation not found'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  SELECT m.role INTO v_caller_role
  FROM public.organization_members m
  WHERE m.organization_id = p_organization_id
    AND m.user_id = v_uid
    AND m.status = 'Active'
    AND m.role IN ('owner', 'admin');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Only an active organization owner or admin may revoke invitations'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF v_caller_role = 'admin' AND v_inv.role = 'admin' THEN
    RAISE EXCEPTION 'Only an organization owner may revoke an admin invitation'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF v_inv.status <> 'Pending' THEN
    RAISE EXCEPTION 'Only pending invitations may be revoked'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  UPDATE public.organization_invitations
  SET status = 'Revoked'
  WHERE id = v_inv.id;

  INSERT INTO public.organization_member_audit (
    organization_id,
    invitation_id,
    action,
    old_role,
    acted_by
  )
  VALUES (
    p_organization_id,
    v_inv.id,
    'InviteRevoked',
    v_inv.role,
    v_uid
  );
END;
$$;

REVOKE ALL ON FUNCTION public.revoke_organization_invitation(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.revoke_organization_invitation(uuid, uuid) TO authenticated;

-- ----------------------------------------------------------------------------
-- 3. public.update_organization_member_role(uuid, uuid, text)
--    Source: 20261126070000_phase32b_001_member_invitations_and_audit.sql
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_organization_member_role(
  p_organization_id uuid,
  p_member_id uuid,
  p_new_role text
)
RETURNS public.organization_members
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_org_status text;
  v_caller_role text;
  v_target public.organization_members;
  v_updated public.organization_members;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF p_organization_id IS NULL OR p_member_id IS NULL THEN
    RAISE EXCEPTION 'Organization ID and member ID are required'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  IF p_new_role IS NULL OR p_new_role NOT IN ('admin', 'manager', 'caretaker') THEN
    RAISE EXCEPTION 'Invalid target role: % (owner changes must use Phase 3.2A owner RPCs)', COALESCE(p_new_role, '<NULL>')
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  -- Global lock order: 1) organizations, 2) organization_members id ASC
  SELECT o.status INTO v_org_status FROM public.organizations o WHERE o.id = p_organization_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Organization % not found', p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;
  IF v_org_status <> 'Active' THEN
    RAISE EXCEPTION 'Organization % is not active', p_organization_id
      USING ERRCODE = 'check_violation';
  END IF;

  PERFORM id FROM public.organization_members
  WHERE organization_id = p_organization_id
  ORDER BY id ASC
  FOR UPDATE;

  SELECT m.role INTO v_caller_role
  FROM public.organization_members m
  WHERE m.organization_id = p_organization_id
    AND m.user_id = v_uid
    AND m.status = 'Active'
    AND m.role IN ('owner', 'admin');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Only an active organization owner or admin may update member roles'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT * INTO v_target
  FROM public.organization_members
  WHERE id = p_member_id
    AND organization_id = p_organization_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found in organization'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  IF v_target.user_id = v_uid THEN
    RAISE EXCEPTION 'Users cannot change their own role'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF v_target.role = 'owner' THEN
    RAISE EXCEPTION 'Owner role changes must use Phase 3.2A owner RPCs'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF v_caller_role = 'admin' AND (v_target.role = 'admin' OR p_new_role = 'admin') THEN
    RAISE EXCEPTION 'Only an organization owner may manage admin roles'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  UPDATE public.organization_members
  SET role = p_new_role
  WHERE id = v_target.id
  RETURNING * INTO v_updated;

  INSERT INTO public.organization_member_audit (
    organization_id,
    member_id,
    target_user_id,
    action,
    old_role,
    new_role,
    old_status,
    new_status,
    acted_by
  )
  VALUES (
    p_organization_id,
    v_target.id,
    v_target.user_id,
    'RoleChanged',
    v_target.role,
    v_updated.role,
    v_target.status,
    v_updated.status,
    v_uid
  );

  RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.update_organization_member_role(uuid, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_organization_member_role(uuid, uuid, text) TO authenticated;

-- ----------------------------------------------------------------------------
-- 4. public.set_organization_member_status(uuid, uuid, text)
--    Source: 20261126070000_phase32b_001_member_invitations_and_audit.sql
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_organization_member_status(
  p_organization_id uuid,
  p_member_id uuid,
  p_new_status text
)
RETURNS public.organization_members
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_org_status text;
  v_caller_role text;
  v_target public.organization_members;
  v_updated public.organization_members;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF p_organization_id IS NULL OR p_member_id IS NULL THEN
    RAISE EXCEPTION 'Organization ID and member ID are required'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  IF p_new_status IS NULL OR p_new_status NOT IN ('Active', 'Inactive', 'Suspended') THEN
    RAISE EXCEPTION 'Invalid target status: %', COALESCE(p_new_status, '<NULL>')
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  -- Global lock order: 1) organizations, 2) organization_members id ASC
  SELECT o.status INTO v_org_status FROM public.organizations o WHERE o.id = p_organization_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Organization % not found', p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;
  IF v_org_status <> 'Active' THEN
    RAISE EXCEPTION 'Organization % is not active', p_organization_id
      USING ERRCODE = 'check_violation';
  END IF;

  PERFORM id FROM public.organization_members
  WHERE organization_id = p_organization_id
  ORDER BY id ASC
  FOR UPDATE;

  SELECT m.role INTO v_caller_role
  FROM public.organization_members m
  WHERE m.organization_id = p_organization_id
    AND m.user_id = v_uid
    AND m.status = 'Active'
    AND m.role IN ('owner', 'admin');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Only an active organization owner or admin may update member status'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT * INTO v_target
  FROM public.organization_members
  WHERE id = p_member_id
    AND organization_id = p_organization_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found in organization'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  IF v_target.user_id = v_uid THEN
    RAISE EXCEPTION 'Users cannot change their own membership status'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF v_target.role = 'owner' THEN
    RAISE EXCEPTION 'Owner status changes must use Phase 3.2A owner RPCs'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF v_caller_role = 'admin' AND v_target.role = 'admin' THEN
    RAISE EXCEPTION 'Only an organization owner may manage admin status'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  UPDATE public.organization_members
  SET status = p_new_status
  WHERE id = v_target.id
  RETURNING * INTO v_updated;

  INSERT INTO public.organization_member_audit (
    organization_id,
    member_id,
    target_user_id,
    action,
    old_role,
    new_role,
    old_status,
    new_status,
    acted_by
  )
  VALUES (
    p_organization_id,
    v_target.id,
    v_target.user_id,
    'StatusChanged',
    v_target.role,
    v_updated.role,
    v_target.status,
    v_updated.status,
    v_uid
  );

  RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.set_organization_member_status(uuid, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_organization_member_status(uuid, uuid, text) TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. public.accept_organization_invitation(text)
--    Source: 20261126071000_phase32b_002_fix_accept_invitation_ambiguity.sql
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.accept_organization_invitation(
  p_token text
)
RETURNS TABLE (
  member_id uuid,
  organization_id uuid,
  role text,
  status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_token_hash text;
  v_inv_id uuid;
  v_org_id uuid;
  v_org_status text;
  v_inv public.organization_invitations;
  v_user_email text;
  v_email_confirmed_at timestamptz;
  v_existing_member public.organization_members;
  v_result_member public.organization_members;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF p_token IS NULL OR char_length(btrim(p_token)) = 0 THEN
    RAISE EXCEPTION 'Invalid or expired invitation'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  v_token_hash := encode(digest(btrim(p_token), 'sha256'), 'hex');

  -- Unlocked lookup first to resolve organization_id without inverting lock order
  SELECT oi.id, oi.organization_id
  INTO v_inv_id, v_org_id
  FROM public.organization_invitations oi
  WHERE oi.token_hash = v_token_hash;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid or expired invitation'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  -- Global lock order: 1) organizations, 2) organization_invitations, 3) organization_members
  SELECT o.status INTO v_org_status FROM public.organizations o WHERE o.id = v_org_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid or expired invitation'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;
  IF v_org_status <> 'Active' THEN
    RAISE EXCEPTION 'Organization is not active'
      USING ERRCODE = 'check_violation';
  END IF;

  SELECT oi.* INTO v_inv
  FROM public.organization_invitations oi
  WHERE oi.id = v_inv_id
    AND oi.organization_id = v_org_id
  FOR UPDATE;

  IF NOT FOUND OR v_inv.status <> 'Pending' OR v_inv.expires_at <= pg_catalog.now() THEN
    IF FOUND AND v_inv.status = 'Pending' AND v_inv.expires_at <= pg_catalog.now() THEN
      UPDATE public.organization_invitations oi SET status = 'Expired' WHERE oi.id = v_inv.id;
    END IF;
    RAISE EXCEPTION 'Invalid or expired invitation'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  PERFORM m.id FROM public.organization_members m
  WHERE m.organization_id = v_org_id
  ORDER BY m.id ASC
  FOR UPDATE;

  -- Verify caller's confirmed email directly from auth.users
  SELECT lower(btrim(COALESCE(u.email, ''))), u.email_confirmed_at
  INTO v_user_email, v_email_confirmed_at
  FROM auth.users u
  WHERE u.id = v_uid;

  IF v_email_confirmed_at IS NULL OR v_user_email <> v_inv.email THEN
    RAISE EXCEPTION 'Verified email does not match invitation'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT m.* INTO v_existing_member
  FROM public.organization_members m
  WHERE m.organization_id = v_org_id
    AND m.user_id = v_uid;

  IF FOUND THEN
    IF v_existing_member.status = 'Active' THEN
      RAISE EXCEPTION 'User is already an active member of this organization'
        USING ERRCODE = 'invalid_parameter_value';
    END IF;

    IF v_existing_member.role = 'owner' THEN
      RAISE EXCEPTION 'Owner membership cannot be modified via invitation acceptance'
        USING ERRCODE = 'insufficient_privilege';
    END IF;

    UPDATE public.organization_members m
    SET role = v_inv.role,
        status = 'Active'
    WHERE m.id = v_existing_member.id
    RETURNING * INTO v_result_member;
  ELSE
    INSERT INTO public.organization_members (organization_id, user_id, role, status)
    VALUES (v_org_id, v_uid, v_inv.role, 'Active')
    RETURNING * INTO v_result_member;
  END IF;

  UPDATE public.organization_invitations oi
  SET status = 'Accepted',
      accepted_by = v_uid,
      accepted_at = pg_catalog.now()
  WHERE oi.id = v_inv.id;

  INSERT INTO public.organization_member_audit (
    organization_id,
    invitation_id,
    member_id,
    target_user_id,
    action,
    old_role,
    new_role,
    old_status,
    new_status,
    acted_by
  )
  VALUES (
    v_org_id,
    v_inv.id,
    v_result_member.id,
    v_uid,
    'InviteAccepted',
    v_existing_member.role,
    v_result_member.role,
    v_existing_member.status,
    v_result_member.status,
    v_uid
  );

  RETURN QUERY
  SELECT
    v_result_member.id,
    v_result_member.organization_id,
    v_result_member.role,
    v_result_member.status;
END;
$$;

REVOKE ALL ON FUNCTION public.accept_organization_invitation(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_organization_invitation(text) TO authenticated;

COMMIT;
