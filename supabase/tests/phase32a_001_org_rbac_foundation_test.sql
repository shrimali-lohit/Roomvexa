-- Roomvexa Phase 3.2A — Migration 001 Deterministic SQL Verification Suite
-- Executes inside a single rolled-back transaction using dynamically generated per-run
-- UUIDs, emails, and slugs (zero fixed fixtures, zero ON CONFLICT reuse).

BEGIN;

-- ---------------------------------------------------------------------------
-- SETUP: Seed isolated per-run auth.users fixtures (rolled back at end of test)
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  v_tag           text := replace(gen_random_uuid()::text, '-', '');
  v_user_owner1   uuid := gen_random_uuid();
  v_user_admin1   uuid := gen_random_uuid();
  v_user_mgr1     uuid := gen_random_uuid();
  v_user_ct1      uuid := gen_random_uuid();
  v_user_admin2   uuid := gen_random_uuid();
  v_user_owner2   uuid := gen_random_uuid();
BEGIN
  INSERT INTO auth.users (id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  VALUES
    (v_user_owner1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'owner1-' || v_tag || '@roomvexa.test',     '{}', '{}', now(), now()),
    (v_user_admin1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin1-' || v_tag || '@roomvexa.test',     '{}', '{}', now(), now()),
    (v_user_mgr1,   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mgr1-' || v_tag || '@roomvexa.test',       '{}', '{}', now(), now()),
    (v_user_ct1,    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'caretaker1-' || v_tag || '@roomvexa.test', '{}', '{}', now(), now()),
    (v_user_admin2, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin2-' || v_tag || '@roomvexa.test',     '{}', '{}', now(), now()),
    (v_user_owner2, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'owner2-' || v_tag || '@roomvexa.test',     '{}', '{}', now(), now());

  PERFORM set_config('test.tag',           v_tag, true);
  PERFORM set_config('test.u_owner1',      v_user_owner1::text, true);
  PERFORM set_config('test.u_admin1',      v_user_admin1::text, true);
  PERFORM set_config('test.u_mgr1',        v_user_mgr1::text, true);
  PERFORM set_config('test.u_caretaker1',  v_user_ct1::text, true);
  PERFORM set_config('test.u_admin2',      v_user_admin2::text, true);
  PERFORM set_config('test.u_owner2',      v_user_owner2::text, true);
END $$;

-- ---------------------------------------------------------------------------
-- BLOCK 1: anon SQL Table Privilege Rejection (separate from RLS)
-- ---------------------------------------------------------------------------
SET LOCAL ROLE anon;

DO $$
DECLARE
  v_tag    text := current_setting('test.tag');
  v_owner1 uuid := current_setting('test.u_owner1')::uuid;
  v_failed boolean;
BEGIN
  v_failed := false;
  BEGIN PERFORM count(*) FROM public.organizations; EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 1a FAILED: anon has SELECT on organizations'; END IF;

  v_failed := false;
  BEGIN INSERT INTO public.organizations (name, slug, created_by) VALUES ('X', 'x-slug-' || v_tag, v_owner1); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 1b FAILED: anon has INSERT on organizations'; END IF;

  v_failed := false;
  BEGIN PERFORM count(*) FROM public.organization_members; EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 1c FAILED: anon has SELECT on organization_members'; END IF;

  v_failed := false;
  BEGIN PERFORM count(*) FROM public.organization_ownership_audit; EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 1d FAILED: anon has SELECT on organization_ownership_audit'; END IF;

  v_failed := false;
  BEGIN PERFORM public.create_organization('Anon Org', 'anon-org-' || v_tag); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 1e FAILED: anon could execute create_organization'; END IF;
END $$;

RESET ROLE;

-- ---------------------------------------------------------------------------
-- BLOCK 2: authenticated Organization Creation, Plan Security, Protected Columns,
--          Strict Role Hierarchy (Owner / Admin / Manager / Caretaker),
--          RLS Isolation, and Owner RPCs
-- ---------------------------------------------------------------------------
SET LOCAL ROLE authenticated;

DO $$
DECLARE
  v_tag             text := current_setting('test.tag');
  v_user_owner1     uuid := current_setting('test.u_owner1')::uuid;
  v_user_admin1     uuid := current_setting('test.u_admin1')::uuid;
  v_user_mgr1       uuid := current_setting('test.u_mgr1')::uuid;
  v_user_caretaker1 uuid := current_setting('test.u_caretaker1')::uuid;
  v_user_admin2     uuid := current_setting('test.u_admin2')::uuid;
  v_user_owner2     uuid := current_setting('test.u_owner2')::uuid;

  v_org1 public.organizations;
  v_org2 public.organizations;
  v_org1_owner_member_id     uuid;
  v_org1_admin_member_id     uuid;
  v_org1_admin2_member_id    uuid;
  v_org1_mgr_member_id       uuid;
  v_org1_caretaker_member_id uuid;
  v_audit public.organization_ownership_audit;
  v_count integer;
  v_failed boolean;
BEGIN
  -- 2.1 Basic plan enforcement during organization creation
  PERFORM set_config('request.jwt.claim.sub', v_user_owner1::text, true);
  PERFORM set_config('request.jwt.claim.role', 'authenticated', true);

  v_org1 := public.create_organization('Sunrise PG', 'sunrise-' || v_tag);
  IF v_org1.id IS NULL OR v_org1.plan_tier <> 'basic' OR v_org1.status <> 'Active' THEN
    RAISE EXCEPTION 'TEST 2.1 FAILED: org must default to basic + Active';
  END IF;

  SELECT id INTO v_org1_owner_member_id
  FROM public.organization_members
  WHERE organization_id = v_org1.id AND user_id = v_user_owner1 AND role = 'owner' AND status = 'Active';
  IF v_org1_owner_member_id IS NULL THEN
    RAISE EXCEPTION 'TEST 2.1 FAILED: creator was not added as active owner';
  END IF;

  PERFORM set_config('request.jwt.claim.sub', v_user_owner2::text, true);
  v_org2 := public.create_organization('Moonlight PG', 'moonlight-' || v_tag);

  -- 2.2 Attempt to create organization with smart or ai_pro
  PERFORM set_config('request.jwt.claim.sub', v_user_owner1::text, true);

  v_failed := false;
  BEGIN
    EXECUTE 'SELECT public.create_organization($1, $2, $3)' USING 'Paid PG', 'paid-' || v_tag, 'ai_pro';
  EXCEPTION WHEN undefined_function THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.2a FAILED: ai_pro arg accepted'; END IF;

  v_failed := false;
  BEGIN
    EXECUTE 'SELECT public.create_organization($1, $2, $3)' USING 'Smart PG', 'smart-' || v_tag, 'smart';
  EXCEPTION WHEN undefined_function THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.2b FAILED: smart arg accepted'; END IF;

  -- 2.3 SQL Table & Column Privilege checks (distinct from RLS)
  v_failed := false;
  BEGIN
    INSERT INTO public.organizations (name, slug, plan_tier, created_by)
    VALUES ('Direct PG', 'direct-' || v_tag, 'ai_pro', v_user_owner1);
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.3a FAILED: direct INSERT on organizations allowed'; END IF;

  v_failed := false;
  BEGIN
    DELETE FROM public.organizations WHERE id = v_org1.id;
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.3b FAILED: direct DELETE on organizations allowed'; END IF;

  v_failed := false;
  BEGIN
    UPDATE public.organizations SET plan_tier = 'ai_pro' WHERE id = v_org1.id;
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.3c FAILED: direct UPDATE on organizations.plan_tier allowed'; END IF;

  v_failed := false;
  BEGIN
    UPDATE public.organizations SET status = 'Suspended' WHERE id = v_org1.id;
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.3d FAILED: direct UPDATE on organizations.status allowed'; END IF;

  -- Safe profile columns ARE updatable by owner
  UPDATE public.organizations SET name = 'Sunrise PG Pro', slug = 'sunrise-pro-' || v_tag WHERE id = v_org1.id;

  -- 2.4 Owner RBAC permissions: Owner can create/update/remove Admin, Manager, Caretaker
  INSERT INTO public.organization_members (organization_id, user_id, role, status)
  VALUES (v_org1.id, v_user_admin1, 'admin', 'Active')
  RETURNING id INTO v_org1_admin_member_id;

  INSERT INTO public.organization_members (organization_id, user_id, role, status)
  VALUES (v_org1.id, v_user_admin2, 'admin', 'Active')
  RETURNING id INTO v_org1_admin2_member_id;

  -- Owner can demote and re-promote an Admin (manager <-> admin) and delete a peer Admin
  UPDATE public.organization_members SET role = 'manager' WHERE id = v_org1_admin2_member_id;
  UPDATE public.organization_members SET role = 'admin'   WHERE id = v_org1_admin2_member_id;

  -- Direct UPDATE/DELETE on existing owner rows is blocked by RLS (must use RPCs)
  UPDATE public.organization_members SET role = 'admin' WHERE id = v_org1_owner_member_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.4a FAILED: direct UPDATE touched owner row'; END IF;

  DELETE FROM public.organization_members WHERE id = v_org1_owner_member_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.4b FAILED: direct DELETE touched owner row'; END IF;

  -- 2.5 Strict Admin RBAC: Admin manages Manager & Caretaker ONLY; cannot manage Admins or Owners
  PERFORM set_config('request.jwt.claim.sub', v_user_admin1::text, true);

  -- Admin CAN create Manager and Caretaker, and update them between Manager and Caretaker
  INSERT INTO public.organization_members (organization_id, user_id, role, status)
  VALUES (v_org1.id, v_user_mgr1, 'manager', 'Active')
  RETURNING id INTO v_org1_mgr_member_id;

  INSERT INTO public.organization_members (organization_id, user_id, role, status)
  VALUES (v_org1.id, v_user_caretaker1, 'caretaker', 'Active')
  RETURNING id INTO v_org1_caretaker_member_id;

  UPDATE public.organization_members SET role = 'caretaker' WHERE id = v_org1_mgr_member_id;
  UPDATE public.organization_members SET role = 'manager'   WHERE id = v_org1_mgr_member_id;

  -- (A) Admin CANNOT create another Admin (RLS WITH CHECK)
  v_failed := false;
  BEGIN
    INSERT INTO public.organization_members (organization_id, user_id, role, status)
    VALUES (v_org1.id, v_user_owner2, 'admin', 'Active');
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.5A FAILED: admin created another admin'; END IF;

  -- (B) Admin CANNOT promote Manager or Caretaker to Admin (RLS WITH CHECK)
  v_failed := false;
  BEGIN
    UPDATE public.organization_members SET role = 'admin' WHERE id = v_org1_mgr_member_id;
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.5B1 FAILED: admin promoted manager to admin'; END IF;

  v_failed := false;
  BEGIN
    UPDATE public.organization_members SET role = 'admin' WHERE id = v_org1_caretaker_member_id;
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.5B2 FAILED: admin promoted caretaker to admin'; END IF;

  -- Admin CANNOT promote self or Manager to Owner (RLS WITH CHECK)
  v_failed := false;
  BEGIN
    UPDATE public.organization_members SET role = 'owner' WHERE id = v_org1_mgr_member_id;
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.5B3 FAILED: admin promoted manager to owner'; END IF;

  -- (C) Admin CANNOT update existing Admin membership (peer or self; RLS USING filters out row)
  UPDATE public.organization_members SET status = 'Inactive' WHERE id = v_org1_admin2_member_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.5C1 FAILED: admin updated peer admin membership'; END IF;

  UPDATE public.organization_members SET role = 'manager' WHERE id = v_org1_admin_member_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.5C2 FAILED: admin updated own admin membership'; END IF;

  -- (D) Admin CANNOT delete existing Admin membership (RLS USING filters out row)
  DELETE FROM public.organization_members WHERE id = v_org1_admin2_member_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.5D FAILED: admin deleted peer admin membership'; END IF;

  -- Column privilege blocks changing organization_id on existing member
  v_failed := false;
  BEGIN
    UPDATE public.organization_members SET organization_id = v_org2.id WHERE id = v_org1_mgr_member_id;
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.5e FAILED: organization_id column update allowed'; END IF;

  -- Owner CAN delete peer admin2 now (proving Owner retains full Admin management)
  PERFORM set_config('request.jwt.claim.sub', v_user_owner1::text, true);
  DELETE FROM public.organization_members WHERE id = v_org1_admin2_member_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 1 THEN RAISE EXCEPTION 'TEST 2.5f FAILED: owner could not delete peer admin'; END IF;

  -- 2.6 Manager & Caretaker RBAC Denial (RLS checks — authenticated has SQL table privileges)
  -- (E) Manager cannot INSERT / UPDATE / DELETE organization_members
  PERFORM set_config('request.jwt.claim.sub', v_user_mgr1::text, true);

  v_failed := false;
  BEGIN
    INSERT INTO public.organization_members (organization_id, user_id, role, status)
    VALUES (v_org1.id, v_user_admin2, 'caretaker', 'Active');
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6E1 FAILED: manager inserted into organization_members'; END IF;

  UPDATE public.organization_members SET role = 'manager' WHERE id = v_org1_caretaker_member_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6E2 FAILED: manager updated organization_members'; END IF;

  DELETE FROM public.organization_members WHERE id = v_org1_caretaker_member_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6E3 FAILED: manager deleted organization_members'; END IF;

  -- (G1) Manager cannot UPDATE organizations (even allowed columns name/slug)
  UPDATE public.organizations SET name = 'Manager Hijack' WHERE id = v_org1.id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6G1 FAILED: manager updated organizations'; END IF;

  -- (H1) Manager cannot SELECT organization_ownership_audit
  PERFORM set_config('request.jwt.claim.sub', v_user_owner1::text, true);
  PERFORM public.promote_member_to_owner(v_org1.id, v_org1_admin_member_id);
  v_audit := public.transfer_organization_ownership(v_org1.id, v_org1_admin_member_id, 'Audit visibility fixture');

  PERFORM set_config('request.jwt.claim.sub', v_user_mgr1::text, true);
  SELECT count(*) INTO v_count FROM public.organization_ownership_audit WHERE organization_id = v_org1.id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6H1 FAILED: manager read organization_ownership_audit'; END IF;

  -- (I1) Manager cannot execute owner RPC functions
  v_failed := false;
  BEGIN PERFORM public.promote_member_to_owner(v_org1.id, v_org1_mgr_member_id); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6I1a FAILED: manager executed promote_member_to_owner'; END IF;

  v_failed := false;
  BEGIN PERFORM public.demote_or_deactivate_owner(v_org1.id, v_org1_admin_member_id, 'admin', 'Active'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6I1b FAILED: manager executed demote_or_deactivate_owner'; END IF;

  v_failed := false;
  BEGIN PERFORM public.remove_organization_owner(v_org1.id, v_org1_admin_member_id); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6I1c FAILED: manager executed remove_organization_owner'; END IF;

  v_failed := false;
  BEGIN PERFORM public.transfer_organization_ownership(v_org1.id, v_org1_mgr_member_id, 'Hack'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6I1d FAILED: manager executed transfer_organization_ownership'; END IF;

  -- (F) Caretaker cannot INSERT / UPDATE / DELETE organization_members
  PERFORM set_config('request.jwt.claim.sub', v_user_caretaker1::text, true);

  v_failed := false;
  BEGIN
    INSERT INTO public.organization_members (organization_id, user_id, role, status)
    VALUES (v_org1.id, v_user_admin2, 'caretaker', 'Active');
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6F1 FAILED: caretaker inserted into organization_members'; END IF;

  UPDATE public.organization_members SET status = 'Inactive' WHERE id = v_org1_mgr_member_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6F2 FAILED: caretaker updated organization_members'; END IF;

  DELETE FROM public.organization_members WHERE id = v_org1_mgr_member_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6F3 FAILED: caretaker deleted organization_members'; END IF;

  -- (G2) Caretaker cannot UPDATE organizations
  UPDATE public.organizations SET name = 'Caretaker Hijack' WHERE id = v_org1.id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6G2 FAILED: caretaker updated organizations'; END IF;

  -- (H2) Caretaker cannot SELECT organization_ownership_audit
  SELECT count(*) INTO v_count FROM public.organization_ownership_audit WHERE organization_id = v_org1.id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.6H2 FAILED: caretaker read organization_ownership_audit'; END IF;

  -- (I2) Caretaker cannot execute owner RPC functions
  v_failed := false;
  BEGIN PERFORM public.promote_member_to_owner(v_org1.id, v_org1_caretaker_member_id); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6I2a FAILED: caretaker executed promote_member_to_owner'; END IF;

  v_failed := false;
  BEGIN PERFORM public.demote_or_deactivate_owner(v_org1.id, v_org1_admin_member_id, 'admin', 'Active'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6I2b FAILED: caretaker executed demote_or_deactivate_owner'; END IF;

  v_failed := false;
  BEGIN PERFORM public.remove_organization_owner(v_org1.id, v_org1_admin_member_id); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6I2c FAILED: caretaker executed remove_organization_owner'; END IF;

  v_failed := false;
  BEGIN PERFORM public.transfer_organization_ownership(v_org1.id, v_org1_caretaker_member_id, 'Hack'); EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.6I2d FAILED: caretaker executed transfer_organization_ownership'; END IF;

  -- Transfer ownership back to owner1 for remaining tests
  PERFORM set_config('request.jwt.claim.sub', v_user_admin1::text, true);
  v_audit := public.transfer_organization_ownership(v_org1.id, v_org1_owner_member_id, 'Return ownership to owner1');

  -- 2.7 Cross-organization RLS isolation & forged organization_id rejection (L)
  PERFORM set_config('request.jwt.claim.sub', v_user_owner1::text, true);

  SELECT count(*) INTO v_count FROM public.organizations WHERE id = v_org2.id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.7a FAILED: cross-org read on organizations'; END IF;

  UPDATE public.organizations SET name = 'Cross-Org Hijack' WHERE id = v_org2.id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.7a2 FAILED: cross-org update on organizations'; END IF;

  SELECT count(*) INTO v_count FROM public.organization_members WHERE organization_id = v_org2.id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.7b FAILED: cross-org read on organization_members'; END IF;

  SELECT count(*) INTO v_count FROM public.organization_ownership_audit WHERE organization_id = v_org2.id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'TEST 2.7b2 FAILED: cross-org read on organization_ownership_audit'; END IF;

  v_failed := false;
  BEGIN
    INSERT INTO public.organization_members (organization_id, user_id, role, status)
    VALUES (v_org2.id, v_user_mgr1, 'manager', 'Active');
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7c FAILED: forged organization_id insert succeeded'; END IF;

  -- 2.7d Invalid input validation across RPCs
  v_failed := false;
  BEGIN
    PERFORM public.create_organization('Bad Slug Org', 'INVALID SLUG!');
  EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7d1 FAILED: invalid slug accepted'; END IF;

  v_failed := false;
  BEGIN
    PERFORM public.demote_or_deactivate_owner(v_org1.id, v_org1_owner_member_id, 'superadmin', 'Active');
  EXCEPTION WHEN invalid_parameter_value THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7d2 FAILED: invalid target role accepted'; END IF;

  v_failed := false;
  BEGIN
    PERFORM public.demote_or_deactivate_owner(v_org1.id, v_org1_owner_member_id, 'admin', 'Deleted');
  EXCEPTION WHEN invalid_parameter_value THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7d3 FAILED: invalid target status accepted'; END IF;

  v_failed := false;
  BEGIN
    PERFORM public.transfer_organization_ownership(v_org1.id, v_org1_owner_member_id, 'Self transfer');
  EXCEPTION WHEN invalid_parameter_value THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7d4 FAILED: self ownership transfer accepted'; END IF;

  -- Inactive member cannot be promoted to owner or receive ownership
  UPDATE public.organization_members SET status = 'Inactive' WHERE id = v_org1_caretaker_member_id;

  v_failed := false;
  BEGIN
    PERFORM public.promote_member_to_owner(v_org1.id, v_org1_caretaker_member_id);
  EXCEPTION WHEN invalid_parameter_value THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7d5 FAILED: inactive member promoted to owner'; END IF;

  v_failed := false;
  BEGIN
    PERFORM public.transfer_organization_ownership(v_org1.id, v_org1_caretaker_member_id, 'Inactive target');
  EXCEPTION WHEN invalid_parameter_value THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.7d6 FAILED: ownership transferred to inactive member'; END IF;

  UPDATE public.organization_members SET status = 'Active' WHERE id = v_org1_caretaker_member_id;

  -- 2.8 Last-owner protection & Owner Promotion / Demotion / Removal RPCs (K)
  v_failed := false;
  BEGIN
    PERFORM public.demote_or_deactivate_owner(v_org1.id, v_org1_owner_member_id, 'admin', 'Active');
  EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.8a FAILED: last active owner demoted via RPC'; END IF;

  v_failed := false;
  BEGIN
    PERFORM public.demote_or_deactivate_owner(v_org1.id, v_org1_owner_member_id, 'owner', 'Inactive');
  EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.8b FAILED: last active owner deactivated via RPC'; END IF;

  v_failed := false;
  BEGIN
    PERFORM public.remove_organization_owner(v_org1.id, v_org1_owner_member_id);
  EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.8c FAILED: last active owner removed via RPC'; END IF;

  -- Admin cannot call promote_member_to_owner
  PERFORM set_config('request.jwt.claim.sub', v_user_admin1::text, true);
  v_failed := false;
  BEGIN
    PERFORM public.promote_member_to_owner(v_org1.id, v_org1_admin_member_id);
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.8d FAILED: admin executed promote_member_to_owner'; END IF;

  -- Owner promotes caretaker -> owner, then removes co-owner caretaker via remove_organization_owner (success path)
  PERFORM set_config('request.jwt.claim.sub', v_user_owner1::text, true);
  PERFORM public.promote_member_to_owner(v_org1.id, v_org1_caretaker_member_id);
  PERFORM public.remove_organization_owner(v_org1.id, v_org1_caretaker_member_id);
  IF EXISTS (SELECT 1 FROM public.organization_members WHERE id = v_org1_caretaker_member_id) THEN
    RAISE EXCEPTION 'TEST 2.8d2 FAILED: remove_organization_owner did not delete second owner';
  END IF;

  -- Owner promotes admin1 -> owner, demotes self -> admin, then remaining sole owner cannot be demoted
  PERFORM public.promote_member_to_owner(v_org1.id, v_org1_admin_member_id);
  PERFORM public.demote_or_deactivate_owner(v_org1.id, v_org1_owner_member_id, 'admin', 'Active');

  PERFORM set_config('request.jwt.claim.sub', v_user_admin1::text, true);
  v_failed := false;
  BEGIN
    PERFORM public.demote_or_deactivate_owner(v_org1.id, v_org1_admin_member_id, 'admin', 'Active');
  EXCEPTION WHEN check_violation THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.8e FAILED: remaining sole owner demoted'; END IF;

  -- 2.9 Audit log write protection (SQL table privileges)
  v_failed := false;
  BEGIN
    INSERT INTO public.organization_ownership_audit (organization_id, previous_owner_member_id, new_owner_member_id, transferred_by)
    VALUES (v_org1.id, v_org1_owner_member_id, v_org1_admin_member_id, v_user_admin1);
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.9a FAILED: direct INSERT on audit table allowed'; END IF;

  v_failed := false;
  BEGIN
    UPDATE public.organization_ownership_audit SET reason = 'Tampered' WHERE id = v_audit.id;
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.9b FAILED: direct UPDATE on audit table allowed'; END IF;

  v_failed := false;
  BEGIN
    DELETE FROM public.organization_ownership_audit WHERE id = v_audit.id;
  EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.9c FAILED: direct DELETE on audit table allowed'; END IF;

  -- 2.10 Trigger function direct execution rejection
  v_failed := false;
  BEGIN EXECUTE 'SELECT public.trg_protect_last_active_owner()'; EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.10a FAILED: trg_protect_last_active_owner executable by authenticated'; END IF;

  v_failed := false;
  BEGIN EXECUTE 'SELECT public.trg_set_updated_at()'; EXCEPTION WHEN insufficient_privilege THEN v_failed := true; END;
  IF NOT v_failed THEN RAISE EXCEPTION 'TEST 2.10b FAILED: trg_set_updated_at executable by authenticated'; END IF;

  RAISE NOTICE 'ALL PHASE 3.2A MIGRATION 001 DETERMINISTIC TESTS PASSED';
END $$;

RESET ROLE;
ROLLBACK;

-- ===========================================================================
-- REPEATABLE TWO-SESSION CONCURRENCY TEST PROCEDURE (psql / bash)
-- Tests live FOR UPDATE serialization on the parent organizations row when two
-- co-owners simultaneously attempt to demote each other:
--
--   # Terminal 1 (hold transaction open after acquiring org lock):
--   psql "$DATABASE_URL" -c "BEGIN; SET LOCAL ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '<owner1_uid>', true); SELECT public.demote_or_deactivate_owner('<org_id>', '<owner1_member_id>', 'admin', 'Active'); SELECT pg_sleep(5); COMMIT;" &
--
--   # Terminal 2 (start 1 second later; blocks on organizations FOR UPDATE, then fails):
--   sleep 1 && psql "$DATABASE_URL" -c "BEGIN; SET LOCAL ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '<owner2_uid>', true); SELECT public.demote_or_deactivate_owner('<org_id>', '<owner2_member_id>', 'admin', 'Active'); COMMIT;"
--
-- Expected result:
--   Terminal 1 commits cleanly; Terminal 2 blocks until Terminal 1 commits, then
--   raises SQLSTATE 23514 (check_violation): "Cannot demote or deactivate the last active owner".
-- ===========================================================================
