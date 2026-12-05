-- Roomvexa Phase 3.2B — Member Invitations & Audit Verification Suite
-- Executes inside a single rolled-back transaction using dynamically generated per-run
-- UUIDs, emails, and slugs (zero fixed fixtures, zero ON CONFLICT reuse).
-- Prerequisite on local PostgreSQL 18.7 shim: auth.users must include email_confirmed_at timestamptz.
-- Never run on Supabase production.

BEGIN;

-- ---------------------------------------------------------------------------
-- SETUP: Seed isolated per-run auth.users fixtures (rolled back at end of test)
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  v_tag        text := replace(gen_random_uuid()::text, '-', '');
  v_owner1     uuid := gen_random_uuid();
  v_admin1     uuid := gen_random_uuid();
  v_mgr1       uuid := gen_random_uuid();
  v_caretaker1 uuid := gen_random_uuid();
  v_unverified uuid := gen_random_uuid();
  v_expired    uuid := gen_random_uuid();
  v_org2_owner uuid := gen_random_uuid();

  v_email_owner1     text := 'owner32b-' || v_tag || '@roomvexa.test';
  v_email_admin1     text := 'admin32b-' || v_tag || '@roomvexa.test';
  v_email_mgr1       text := 'mgr32b-' || v_tag || '@roomvexa.test';
  v_email_caretaker1 text := 'caretaker32b-' || v_tag || '@roomvexa.test';
  v_email_unverified text := 'unverified-' || v_tag || '@roomvexa.test';
  v_email_expired    text := 'expired-' || v_tag || '@roomvexa.test';
  v_email_org2_owner text := 'org2owner-' || v_tag || '@roomvexa.test';
BEGIN
  INSERT INTO auth.users (id, instance_id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  VALUES
    (v_owner1,     '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', v_email_owner1,     now(), '{}', '{}', now(), now()),
    (v_admin1,     '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', v_email_admin1,     now(), '{}', '{}', now(), now()),
    (v_mgr1,       '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', v_email_mgr1,       now(), '{}', '{}', now(), now()),
    (v_caretaker1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', v_email_caretaker1, now(), '{}', '{}', now(), now()),
    (v_unverified, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', v_email_unverified, NULL,  '{}', '{}', now(), now()),
    (v_expired,    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', v_email_expired,    now(), '{}', '{}', now(), now()),
    (v_org2_owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', v_email_org2_owner, now(), '{}', '{}', now(), now());

  PERFORM set_config('test.tag',               v_tag, true);
  PERFORM set_config('test.u_owner1',          v_owner1::text, true);
  PERFORM set_config('test.u_admin1',          v_admin1::text, true);
  PERFORM set_config('test.u_mgr1',            v_mgr1::text, true);
  PERFORM set_config('test.u_caretaker1',      v_caretaker1::text, true);
  PERFORM set_config('test.u_unverified',      v_unverified::text, true);
  PERFORM set_config('test.u_expired',         v_expired::text, true);
  PERFORM set_config('test.u_org2_owner',      v_org2_owner::text, true);
  PERFORM set_config('test.e_owner1',          v_email_owner1, true);
  PERFORM set_config('test.e_admin1',          v_email_admin1, true);
  PERFORM set_config('test.e_mgr1',            v_email_mgr1, true);
  PERFORM set_config('test.e_caretaker1',      v_email_caretaker1, true);
  PERFORM set_config('test.e_unverified',      v_email_unverified, true);
  PERFORM set_config('test.e_expired',         v_email_expired, true);
END $$;

-- ---------------------------------------------------------------------------
-- BLOCK 1: anon Privilege Rejection
-- ---------------------------------------------------------------------------
SET LOCAL ROLE anon;

DO $$
DECLARE v_failed boolean;
BEGIN
  v_failed := false;
  BEGIN PERFORM count(*) FROM public.organization_invitations; EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 1a FAILED: anon has SELECT on organization_invitations'; END IF;

  v_failed := false;
  BEGIN PERFORM count(*) FROM public.organization_member_audit; EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 1b FAILED: anon has SELECT on organization_member_audit'; END IF;

  v_failed := false;
  BEGIN PERFORM public.accept_organization_invitation('fake'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 1c FAILED: anon executed accept_organization_invitation'; END IF;
END $$;

RESET ROLE;

-- ---------------------------------------------------------------------------
-- BLOCK 2: authenticated Phase 3.2B Invitations, Acceptance, Role/Status, Audit & RLS
-- ---------------------------------------------------------------------------
SET LOCAL ROLE authenticated;

DO $$
DECLARE
  v_tag              text := current_setting('test.tag');
  v_owner1           uuid := current_setting('test.u_owner1')::uuid;
  v_admin1           uuid := current_setting('test.u_admin1')::uuid;
  v_mgr1             uuid := current_setting('test.u_mgr1')::uuid;
  v_caretaker1       uuid := current_setting('test.u_caretaker1')::uuid;
  v_unverified       uuid := current_setting('test.u_unverified')::uuid;
  v_org2_owner       uuid := current_setting('test.u_org2_owner')::uuid;
  v_email_owner1     text := current_setting('test.e_owner1');
  v_email_admin1     text := current_setting('test.e_admin1');
  v_email_mgr1       text := current_setting('test.e_mgr1');
  v_email_caretaker1 text := current_setting('test.e_caretaker1');
  v_email_unverified text := current_setting('test.e_unverified');
  v_email_expired    text := current_setting('test.e_expired');

  v_org1 public.organizations;
  v_org2 public.organizations;
  v_owner1_member_id uuid;
  v_admin1_member_id uuid;
  v_mgr1_member_id uuid;
  v_caretaker1_member_id uuid;

  v_inv_admin_id uuid;
  v_inv_admin_token text;
  v_inv_mgr_id uuid;
  v_inv_mgr_token text;
  v_inv_ct_id uuid;
  v_inv_ct_token text;
  v_inv_rev_id uuid;
  v_inv_rev_token text;
  v_inv_exp_id uuid;
  v_inv_exp_token text;
  v_inv_unv_id uuid;
  v_inv_unv_token text;
  v_err_msg text;
  v_count integer;
  v_failed boolean;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  PERFORM set_config('request.jwt.claim.role', 'authenticated', true);

  v_org1 := public.create_organization('Phase32B PG', 'phase32b-' || v_tag);
  SELECT id INTO v_owner1_member_id FROM public.organization_members WHERE organization_id = v_org1.id AND user_id = v_owner1;

  PERFORM set_config('request.jwt.claim.sub', v_org2_owner::text, true);
  v_org2 := public.create_organization('Other Org PG', 'other32b-' || v_tag);

  -- 2.1 NULL input validation before locks
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  v_failed := false;
  BEGIN PERFORM * FROM public.invite_organization_member(NULL, 'a@b.com', 'manager', 24); EXCEPTION WHEN invalid_parameter_value THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.1a FAILED: NULL org_id accepted'; END IF;

  v_failed := false;
  BEGIN PERFORM * FROM public.invite_organization_member(v_org1.id, 'a@b.com', NULL, 24); EXCEPTION WHEN invalid_parameter_value THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.1b FAILED: NULL role accepted'; END IF;

  v_failed := false;
  BEGIN PERFORM * FROM public.accept_organization_invitation(NULL); EXCEPTION WHEN invalid_parameter_value THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.1c FAILED: NULL token accepted'; END IF;

  -- 2.2 Owner invites Admin (mixed-case email); Admin accepts
  SELECT invitation_id, invite_token INTO v_inv_admin_id, v_inv_admin_token
  FROM public.invite_organization_member(v_org1.id, upper(v_email_admin1), 'admin', 24);

  -- token_hash must not be selectable via column-restricted SELECT
  v_failed := false;
  BEGIN EXECUTE 'SELECT token_hash FROM public.organization_invitations LIMIT 1'; EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.2a FAILED: token_hash is selectable by authenticated'; END IF;

  -- Duplicate pending invite rejected
  v_failed := false;
  BEGIN PERFORM * FROM public.invite_organization_member(v_org1.id, v_email_admin1, 'manager', 24); EXCEPTION WHEN unique_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.2b FAILED: duplicate pending invite allowed'; END IF;

  -- Wrong verified email rejected
  PERFORM set_config('request.jwt.claim.sub', v_mgr1::text, true);
  v_failed := false;
  BEGIN PERFORM * FROM public.accept_organization_invitation(v_inv_admin_token); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.2c FAILED: wrong email accepted invitation'; END IF;

  -- Correct verified email accepts invitation
  PERFORM set_config('request.jwt.claim.sub', v_admin1::text, true);
  SELECT member_id INTO v_admin1_member_id FROM public.accept_organization_invitation(v_inv_admin_token);

  -- Replay acceptance rejected with uniform error
  v_failed := false;
  BEGIN
    PERFORM * FROM public.accept_organization_invitation(v_inv_admin_token);
  EXCEPTION WHEN invalid_parameter_value THEN
    v_err_msg := SQLERRM;
    v_failed := (v_err_msg = 'Invalid or expired invitation');
  END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.2d FAILED: replay acceptance succeeded or leaked state (%)', v_err_msg; END IF;

  -- 2.3 Admin invitation boundaries & Revoked invitation acceptance
  -- Admin cannot invite another Admin
  v_failed := false;
  BEGIN PERFORM * FROM public.invite_organization_member(v_org1.id, 'another_admin-' || v_tag || '@roomvexa.test', 'admin', 24); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.3a FAILED: admin invited another admin'; END IF;

  -- Admin CAN invite Manager and Caretaker
  SELECT invitation_id, invite_token INTO v_inv_mgr_id, v_inv_mgr_token
  FROM public.invite_organization_member(v_org1.id, v_email_mgr1, 'manager', 24);

  SELECT invitation_id, invite_token INTO v_inv_ct_id, v_inv_ct_token
  FROM public.invite_organization_member(v_org1.id, v_email_caretaker1, 'caretaker', 24);

  -- Admin cannot revoke an Owner-created Admin invitation
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  SELECT invitation_id, invite_token INTO v_inv_rev_id, v_inv_rev_token
  FROM public.invite_organization_member(v_org1.id, 'pending_admin-' || v_tag || '@roomvexa.test', 'admin', 24);

  PERFORM set_config('request.jwt.claim.sub', v_admin1::text, true);
  v_failed := false;
  BEGIN PERFORM public.revoke_organization_invitation(v_org1.id, v_inv_rev_id); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.3b FAILED: admin revoked owner-created admin invite'; END IF;

  -- Owner revokes pending admin invite, then revoked invite cannot be accepted (uniform error)
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  PERFORM public.revoke_organization_invitation(v_org1.id, v_inv_rev_id);

  v_failed := false;
  BEGIN
    PERFORM * FROM public.accept_organization_invitation(v_inv_rev_token);
  EXCEPTION WHEN invalid_parameter_value THEN
    v_err_msg := SQLERRM;
    v_failed := (v_err_msg = 'Invalid or expired invitation');
  END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.3c FAILED: revoked invitation accepted or leaked state (%)', v_err_msg; END IF;

  -- Manager & Caretaker accept their invites
  PERFORM set_config('request.jwt.claim.sub', v_mgr1::text, true);
  SELECT member_id INTO v_mgr1_member_id FROM public.accept_organization_invitation(v_inv_mgr_token);

  PERFORM set_config('request.jwt.claim.sub', v_caretaker1::text, true);
  SELECT member_id INTO v_caretaker1_member_id FROM public.accept_organization_invitation(v_inv_ct_token);

  -- 2.4 Unverified email check & create fixture for Expired invitation test (Block 3)
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  SELECT invitation_id, invite_token INTO v_inv_unv_id, v_inv_unv_token
  FROM public.invite_organization_member(v_org1.id, v_email_unverified, 'caretaker', 24);

  SELECT invitation_id, invite_token INTO v_inv_exp_id, v_inv_exp_token
  FROM public.invite_organization_member(v_org1.id, v_email_expired, 'caretaker', 24);

  -- Persist expired invite fixture ID & token in transaction-local settings for Block 3
  PERFORM set_config('test.exp_inv_id', v_inv_exp_id::text, true);
  PERFORM set_config('test.exp_inv_token', v_inv_exp_token, true);

  PERFORM set_config('request.jwt.claim.sub', v_unverified::text, true);
  v_failed := false;
  BEGIN PERFORM * FROM public.accept_organization_invitation(v_inv_unv_token); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.4a FAILED: unverified email accepted invitation'; END IF;

  -- 2.5 Existing active member & existing owner protection
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  v_failed := false;
  BEGIN PERFORM * FROM public.invite_organization_member(v_org1.id, v_email_owner1, 'manager', 24); EXCEPTION WHEN unique_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.5a FAILED: active owner was invited as manager'; END IF;

  -- 2.6 Manager & Caretaker denial on all Phase 3.2B RPCs and tables
  -- (a-e) Manager denial
  PERFORM set_config('request.jwt.claim.sub', v_mgr1::text, true);
  v_failed := false;
  BEGIN PERFORM * FROM public.invite_organization_member(v_org1.id, 'x-' || v_tag || '@y.com', 'caretaker', 24); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6a FAILED: manager invited member'; END IF;

  v_failed := false;
  BEGIN PERFORM public.revoke_organization_invitation(v_org1.id, v_inv_unv_id); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6a2 FAILED: manager revoked invitation'; END IF;

  v_failed := false;
  BEGIN PERFORM public.update_organization_member_role(v_org1.id, v_caretaker1_member_id, 'manager'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6b FAILED: manager changed role'; END IF;

  v_failed := false;
  BEGIN PERFORM public.set_organization_member_status(v_org1.id, v_caretaker1_member_id, 'Inactive'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6c FAILED: manager changed status'; END IF;

  SELECT count(*) INTO v_count FROM public.organization_invitations WHERE organization_id = v_org1.id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6d FAILED: manager read organization_invitations'; END IF;

  SELECT count(*) INTO v_count FROM public.organization_member_audit WHERE organization_id = v_org1.id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6e FAILED: manager read organization_member_audit'; END IF;

  -- (f-k) Caretaker denial
  PERFORM set_config('request.jwt.claim.sub', v_caretaker1::text, true);
  v_failed := false;
  BEGIN PERFORM * FROM public.invite_organization_member(v_org1.id, 'ct_x-' || v_tag || '@y.com', 'caretaker', 24); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6f FAILED: caretaker invited member'; END IF;

  v_failed := false;
  BEGIN PERFORM public.revoke_organization_invitation(v_org1.id, v_inv_unv_id); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6g FAILED: caretaker revoked invitation'; END IF;

  v_failed := false;
  BEGIN PERFORM public.update_organization_member_role(v_org1.id, v_mgr1_member_id, 'caretaker'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6h FAILED: caretaker changed member role'; END IF;

  v_failed := false;
  BEGIN PERFORM public.set_organization_member_status(v_org1.id, v_mgr1_member_id, 'Inactive'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6i FAILED: caretaker changed member status'; END IF;

  SELECT count(*) INTO v_count FROM public.organization_invitations WHERE organization_id = v_org1.id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6j FAILED: caretaker read organization_invitations'; END IF;

  SELECT count(*) INTO v_count FROM public.organization_member_audit WHERE organization_id = v_org1.id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6k FAILED: caretaker read organization_member_audit'; END IF;

  -- 2.7 Role/Status change boundaries & Self-change prevention
  PERFORM set_config('request.jwt.claim.sub', v_admin1::text, true);

  -- Admin cannot change own role or status
  v_failed := false;
  BEGIN PERFORM public.update_organization_member_role(v_org1.id, v_admin1_member_id, 'manager'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7a FAILED: admin changed own role'; END IF;

  v_failed := false;
  BEGIN PERFORM public.set_organization_member_status(v_org1.id, v_admin1_member_id, 'Inactive'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7b FAILED: admin changed own status'; END IF;

  -- Admin cannot promote manager to admin or owner
  v_failed := false;
  BEGIN PERFORM public.update_organization_member_role(v_org1.id, v_mgr1_member_id, 'admin'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7c FAILED: admin promoted manager to admin'; END IF;

  v_failed := false;
  BEGIN PERFORM public.update_organization_member_role(v_org1.id, v_mgr1_member_id, 'owner'); EXCEPTION WHEN invalid_parameter_value THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7d FAILED: role RPC accepted owner target role'; END IF;

  -- Admin CAN update manager <-> caretaker and deactivate/reactivate caretaker
  PERFORM public.update_organization_member_role(v_org1.id, v_caretaker1_member_id, 'manager');
  PERFORM public.set_organization_member_status(v_org1.id, v_caretaker1_member_id, 'Inactive');
  PERFORM public.set_organization_member_status(v_org1.id, v_caretaker1_member_id, 'Active');

  -- Owner CAN promote manager -> admin and cannot modify owner via Phase 3.2B RPCs
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  PERFORM public.update_organization_member_role(v_org1.id, v_mgr1_member_id, 'admin');

  v_failed := false;
  BEGIN PERFORM public.set_organization_member_status(v_org1.id, v_owner1_member_id, 'Inactive'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7e FAILED: owner changed own status via non-owner RPC'; END IF;

  -- 2.8 Cross-organization isolation & Audit immutability
  SELECT count(*) INTO v_count FROM public.organization_invitations WHERE organization_id = v_org2.id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.8a FAILED: cross-org read on invitations'; END IF;

  v_failed := false;
  BEGIN
    INSERT INTO public.organization_member_audit (organization_id, action, acted_by)
    VALUES (v_org1.id, 'Invited', v_owner1);
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.8b FAILED: direct INSERT on organization_member_audit allowed'; END IF;

  -- Persist fixtures for Block 4/5 (Suspended & Archived organization status tests)
  PERFORM set_config('test.org1_id',              v_org1.id::text, true);
  PERFORM set_config('test.caretaker1_member_id', v_caretaker1_member_id::text, true);
  PERFORM set_config('test.unv_inv_id',           v_inv_unv_id::text, true);
  PERFORM set_config('test.unv_inv_token',        v_inv_unv_token, true);
END $$;

RESET ROLE;

-- ---------------------------------------------------------------------------
-- BLOCK 3: Expired Invitation Acceptance (backdated as superuser, tested as authenticated)
-- ---------------------------------------------------------------------------
UPDATE public.organization_invitations
SET created_at = now() - interval '2 days',
    expires_at = now() - interval '1 hour'
WHERE id = current_setting('test.exp_inv_id')::uuid;

SET LOCAL ROLE authenticated;

DO $$
DECLARE
  v_expired_user uuid := current_setting('test.u_expired')::uuid;
  v_err_msg text;
  v_failed boolean := false;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', v_expired_user::text, true);
  PERFORM set_config('request.jwt.claim.role', 'authenticated', true);

  BEGIN
    PERFORM * FROM public.accept_organization_invitation(current_setting('test.exp_inv_token'));
  EXCEPTION WHEN invalid_parameter_value THEN
    v_err_msg := SQLERRM;
    v_failed := (v_err_msg = 'Invalid or expired invitation');
  END;

  IF NOT v_failed THEN
    RAISE EXCEPTION 'TEST 3 FAILED: expired invitation accepted or leaked state (%)', v_err_msg;
  END IF;
END $$;

RESET ROLE;

-- ---------------------------------------------------------------------------
-- BLOCK 4: Suspended Organization Status Rules
-- ---------------------------------------------------------------------------
UPDATE public.organizations
SET status = 'Suspended'
WHERE id = current_setting('test.org1_id')::uuid;

SET LOCAL ROLE authenticated;

DO $$
DECLARE
  v_tag        text := current_setting('test.tag');
  v_owner1     uuid := current_setting('test.u_owner1')::uuid;
  v_unverified uuid := current_setting('test.u_unverified')::uuid;
  v_org1_id    uuid := current_setting('test.org1_id')::uuid;
  v_ct_id      uuid := current_setting('test.caretaker1_member_id')::uuid;
  v_inv_id     uuid := current_setting('test.unv_inv_id')::uuid;
  v_inv_token  text := current_setting('test.unv_inv_token');
  v_failed     boolean;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  PERFORM set_config('request.jwt.claim.role', 'authenticated', true);

  v_failed := false;
  BEGIN PERFORM * FROM public.invite_organization_member(v_org1_id, 'susp-' || v_tag || '@roomvexa.test', 'caretaker', 24); EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 4a FAILED: invite succeeded on Suspended org'; END IF;

  v_failed := false;
  BEGIN PERFORM public.update_organization_member_role(v_org1_id, v_ct_id, 'manager'); EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 4b FAILED: role update succeeded on Suspended org'; END IF;

  v_failed := false;
  BEGIN PERFORM public.set_organization_member_status(v_org1_id, v_ct_id, 'Inactive'); EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 4c FAILED: status update succeeded on Suspended org'; END IF;

  PERFORM set_config('request.jwt.claim.sub', v_unverified::text, true);
  v_failed := false;
  BEGIN PERFORM * FROM public.accept_organization_invitation(v_inv_token); EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 4d FAILED: accept succeeded on Suspended org'; END IF;

  -- Regression: revoke_organization_invitation MUST succeed on Suspended org
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  PERFORM public.revoke_organization_invitation(v_org1_id, v_inv_id);
END $$;

RESET ROLE;

-- ---------------------------------------------------------------------------
-- BLOCK 5: Archived Organization Status Rules (create fresh pending invite first while Active)
-- ---------------------------------------------------------------------------
UPDATE public.organizations
SET status = 'Active'
WHERE id = current_setting('test.org1_id')::uuid;

SET LOCAL ROLE authenticated;

DO $$
DECLARE
  v_tag        text := current_setting('test.tag');
  v_owner1     uuid := current_setting('test.u_owner1')::uuid;
  v_org1_id    uuid := current_setting('test.org1_id')::uuid;
  v_inv_id     uuid;
  v_inv_token  text;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  SELECT invitation_id, invite_token INTO v_inv_id, v_inv_token
  FROM public.invite_organization_member(v_org1_id, 'arch-' || v_tag || '@roomvexa.test', 'caretaker', 24);
  PERFORM set_config('test.arch_inv_id', v_inv_id::text, true);
  PERFORM set_config('test.arch_inv_token', v_inv_token, true);
END $$;

RESET ROLE;

UPDATE public.organizations
SET status = 'Archived'
WHERE id = current_setting('test.org1_id')::uuid;

SET LOCAL ROLE authenticated;

DO $$
DECLARE
  v_tag        text := current_setting('test.tag');
  v_owner1     uuid := current_setting('test.u_owner1')::uuid;
  v_unverified uuid := current_setting('test.u_unverified')::uuid;
  v_org1_id    uuid := current_setting('test.org1_id')::uuid;
  v_ct_id      uuid := current_setting('test.caretaker1_member_id')::uuid;
  v_inv_id     uuid := current_setting('test.arch_inv_id')::uuid;
  v_inv_token  text := current_setting('test.arch_inv_token');
  v_failed     boolean;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  PERFORM set_config('request.jwt.claim.role', 'authenticated', true);

  v_failed := false;
  BEGIN PERFORM * FROM public.invite_organization_member(v_org1_id, 'arch2-' || v_tag || '@roomvexa.test', 'caretaker', 24); EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 5a FAILED: invite succeeded on Archived org'; END IF;

  v_failed := false;
  BEGIN PERFORM public.update_organization_member_role(v_org1_id, v_ct_id, 'manager'); EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 5b FAILED: role update succeeded on Archived org'; END IF;

  v_failed := false;
  BEGIN PERFORM public.set_organization_member_status(v_org1_id, v_ct_id, 'Inactive'); EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 5c FAILED: status update succeeded on Archived org'; END IF;

  PERFORM set_config('request.jwt.claim.sub', v_unverified::text, true);
  v_failed := false;
  BEGIN PERFORM * FROM public.accept_organization_invitation(v_inv_token); EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 5d FAILED: accept succeeded on Archived org'; END IF;

  -- Regression: revoke_organization_invitation MUST succeed on Archived org
  PERFORM set_config('request.jwt.claim.sub', v_owner1::text, true);
  PERFORM public.revoke_organization_invitation(v_org1_id, v_inv_id);

  RAISE NOTICE 'ALL PHASE 3.2B MIGRATION 001 DETERMINISTIC TESTS PASSED';
END $$;

RESET ROLE;
ROLLBACK;

-- ===========================================================================
-- TWO-SESSION CONCURRENCY TEST PROCEDURE (psql)
-- 1. Concurrent accept_organization_invitation(same_token):
--    Session A & B both call accept_organization_invitation('<raw_token>')
--    simultaneously -> Session A succeeds, Session B blocks on organizations
--    FOR UPDATE then raises 'Invalid or expired invitation' (22023).
-- 2. Concurrent invite_organization_member(same_org, same_email):
--    Session A & B both call invite_organization_member('<org_id>', 'x@y.com', 'manager')
--    simultaneously -> Session A succeeds, Session B blocks then raises unique_violation (23505).
-- ===========================================================================
