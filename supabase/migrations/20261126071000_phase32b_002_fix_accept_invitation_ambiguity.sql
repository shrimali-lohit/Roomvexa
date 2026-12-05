-- Roomvexa Phase 3.2B — Migration 002: Fix ambiguous organization_id in accept_organization_invitation
-- Fixes SQLSTATE 42702 where unqualified organization_id collided with the RETURNS TABLE OUT parameter.
-- Preserves exact signature, SECURITY DEFINER, search_path, lock order, validation, audit, and grants.

BEGIN;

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
