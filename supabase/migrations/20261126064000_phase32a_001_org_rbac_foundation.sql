-- Roomvexa Phase 3.2A — Migration 001 (Final Security & Concurrency Revision)
-- Scope: extensions, organizations, organization_members, organization_ownership_audit,
--        explicit REVOKE/GRANT table & column privileges, deadlock-free organization-level
--        locking via owner-only RPCs, updated_at & last-active-owner fail-safe triggers,
--        RLS security helpers, RLS policies, and atomic org/owner RPCs.
-- Note: Does NOT create properties, rooms, beds, tenant_profiles, tenancies, or financial tables.

BEGIN;

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Tables

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 120),
  slug text NOT NULL CHECK (
    slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    AND char_length(slug) BETWEEN 2 AND 80
  ),
  plan_tier text NOT NULL DEFAULT 'basic' CHECK (plan_tier IN ('basic', 'smart', 'ai_pro')),
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Suspended', 'Archived')),
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_organizations_slug UNIQUE (slug)
);

CREATE TABLE public.organization_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('owner', 'admin', 'manager', 'caretaker')),
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Suspended')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_org_members_org_user UNIQUE (organization_id, user_id),
  CONSTRAINT uq_org_members_id_org UNIQUE (id, organization_id)
);

CREATE INDEX idx_org_members_user_active
  ON public.organization_members (user_id, organization_id)
  WHERE (status = 'Active');

CREATE INDEX idx_org_members_org_role_active
  ON public.organization_members (organization_id, role)
  WHERE (status = 'Active');

CREATE TABLE public.organization_ownership_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  previous_owner_member_id uuid NOT NULL,
  new_owner_member_id uuid NOT NULL,
  transferred_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  reason text NULL CHECK (reason IS NULL OR char_length(reason) <= 500),
  transferred_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fk_ownership_audit_prev_member
    FOREIGN KEY (previous_owner_member_id, organization_id)
    REFERENCES public.organization_members(id, organization_id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_ownership_audit_new_member
    FOREIGN KEY (new_owner_member_id, organization_id)
    REFERENCES public.organization_members(id, organization_id)
    ON DELETE RESTRICT,
  CONSTRAINT chk_ownership_audit_distinct_members
    CHECK (previous_owner_member_id <> new_owner_member_id)
);

CREATE INDEX idx_ownership_audit_org_time
  ON public.organization_ownership_audit (organization_id, transferred_at DESC);

-- 3. Lock Down Table Privileges Until RLS & Policies Are Active
-- Application GRANTs are applied after ENABLE/FORCE ROW LEVEL SECURITY and policies in Section 6.

REVOKE ALL ON TABLE public.organizations FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.organization_members FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.organization_ownership_audit FROM PUBLIC, anon, authenticated;

-- 4. Trigger Functions (Internal only — never directly callable by clients)

CREATE OR REPLACE FUNCTION public.trg_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.trg_set_updated_at() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_organizations_set_updated_at
  BEFORE UPDATE ON public.organizations
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_set_updated_at();

CREATE TRIGGER trg_org_members_set_updated_at
  BEFORE UPDATE ON public.organization_members
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_set_updated_at();

-- Fail-safe invariant trigger on organization_members.
-- Note: Does NOT lock public.organizations inside the trigger (which would cause
-- lock-order inversion with direct UPDATEs). Instead, all owner-affecting mutations
-- for authenticated clients are routed through SECURITY DEFINER RPCs that acquire
-- organizations (FOR UPDATE) -> organization_members (ORDER BY id ASC FOR UPDATE).
CREATE OR REPLACE FUNCTION public.trg_protect_last_active_owner()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_remaining_owners integer;
BEGIN
  IF OLD.role = 'owner' AND OLD.status = 'Active' THEN
    IF TG_OP = 'DELETE'
       OR (TG_OP = 'UPDATE' AND (
            NEW.role <> 'owner'
            OR NEW.status <> 'Active'
            OR NEW.organization_id <> OLD.organization_id
          ))
    THEN
      SELECT count(*)
      INTO v_remaining_owners
      FROM public.organization_members
      WHERE organization_id = OLD.organization_id
        AND role = 'owner'
        AND status = 'Active'
        AND id <> OLD.id;

      IF v_remaining_owners = 0 THEN
        RAISE EXCEPTION 'Cannot remove, demote, or deactivate the last active owner of organization %', OLD.organization_id
          USING ERRCODE = 'check_violation';
      END IF;
    END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.trg_protect_last_active_owner() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_org_members_protect_last_active_owner
  BEFORE UPDATE OR DELETE ON public.organization_members
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_protect_last_active_owner();

-- 5. RLS Security Helper Functions
-- SECURITY DEFINER owned by migration owner (postgres) solely to avoid infinite RLS recursion
-- on organization_members when FORCE ROW LEVEL SECURITY is enabled.

CREATE OR REPLACE FUNCTION public.is_org_member(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.organization_members m
      WHERE m.organization_id = p_org_id
        AND m.user_id = auth.uid()
        AND m.status = 'Active'
    );
$$;

REVOKE ALL ON FUNCTION public.is_org_member(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_org_member(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.is_org_admin_or_owner(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.organization_members m
      WHERE m.organization_id = p_org_id
        AND m.user_id = auth.uid()
        AND m.status = 'Active'
        AND m.role IN ('owner', 'admin')
    );
$$;

REVOKE ALL ON FUNCTION public.is_org_admin_or_owner(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_org_admin_or_owner(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.is_org_owner(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.organization_members m
      WHERE m.organization_id = p_org_id
        AND m.user_id = auth.uid()
        AND m.status = 'Active'
        AND m.role = 'owner'
    );
$$;

REVOKE ALL ON FUNCTION public.is_org_owner(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_org_owner(uuid) TO authenticated;

-- 6. Row Level Security

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations FORCE ROW LEVEL SECURITY;

ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members FORCE ROW LEVEL SECURITY;

ALTER TABLE public.organization_ownership_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_ownership_audit FORCE ROW LEVEL SECURITY;

-- organizations policies
CREATE POLICY organizations_select_member
  ON public.organizations
  FOR SELECT
  TO authenticated
  USING (public.is_org_member(id));

CREATE POLICY organizations_update_admin_or_owner
  ON public.organizations
  FOR UPDATE
  TO authenticated
  USING (public.is_org_admin_or_owner(id))
  WITH CHECK (public.is_org_admin_or_owner(id));

CREATE POLICY organizations_deny_direct_insert
  ON public.organizations
  FOR INSERT
  TO authenticated
  WITH CHECK (false);

CREATE POLICY organizations_deny_delete
  ON public.organizations
  FOR DELETE
  TO authenticated
  USING (false);

-- organization_members policies
-- Direct INSERT/UPDATE/DELETE is restricted strictly to non-owner roles ('admin', 'manager', 'caretaker').
-- All owner-affecting operations (promote, demote, deactivate, remove, transfer) MUST go through
-- dedicated SECURITY DEFINER RPCs that lock organizations FOR UPDATE first (eliminating lock-order inversion).
CREATE POLICY org_members_select_member
  ON public.organization_members
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_org_member(organization_id));

CREATE POLICY org_members_insert_non_owner
  ON public.organization_members
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      public.is_org_owner(organization_id)
      AND role IN ('admin', 'manager', 'caretaker')
    )
    OR (
      public.is_org_admin_or_owner(organization_id)
      AND role IN ('manager', 'caretaker')
    )
  );

CREATE POLICY org_members_update_non_owner
  ON public.organization_members
  FOR UPDATE
  TO authenticated
  USING (
    (
      public.is_org_owner(organization_id)
      AND role IN ('admin', 'manager', 'caretaker')
    )
    OR (
      public.is_org_admin_or_owner(organization_id)
      AND role IN ('manager', 'caretaker')
    )
  )
  WITH CHECK (
    (
      public.is_org_owner(organization_id)
      AND role IN ('admin', 'manager', 'caretaker')
    )
    OR (
      public.is_org_admin_or_owner(organization_id)
      AND role IN ('manager', 'caretaker')
    )
  );

CREATE POLICY org_members_delete_non_owner
  ON public.organization_members
  FOR DELETE
  TO authenticated
  USING (
    (
      public.is_org_owner(organization_id)
      AND role IN ('admin', 'manager', 'caretaker')
    )
    OR (
      public.is_org_admin_or_owner(organization_id)
      AND role IN ('manager', 'caretaker')
    )
  );

-- organization_ownership_audit policies (append-only via transfer_organization_ownership RPC)
CREATE POLICY ownership_audit_select_admin_or_owner
  ON public.organization_ownership_audit
  FOR SELECT
  TO authenticated
  USING (public.is_org_admin_or_owner(organization_id));

CREATE POLICY ownership_audit_deny_insert
  ON public.organization_ownership_audit
  FOR INSERT
  TO authenticated
  WITH CHECK (false);

CREATE POLICY ownership_audit_deny_update
  ON public.organization_ownership_audit
  FOR UPDATE
  TO authenticated
  USING (false)
  WITH CHECK (false);

CREATE POLICY ownership_audit_deny_delete
  ON public.organization_ownership_audit
  FOR DELETE
  TO authenticated
  USING (false);

-- Explicit SQL Table & Column Privileges (applied only after RLS + FORCE RLS + policies are active)
GRANT SELECT ON TABLE public.organizations TO authenticated;
GRANT UPDATE (name, slug) ON TABLE public.organizations TO authenticated;

GRANT SELECT, INSERT, DELETE ON TABLE public.organization_members TO authenticated;
GRANT UPDATE (role, status) ON TABLE public.organization_members TO authenticated;

GRANT SELECT ON TABLE public.organization_ownership_audit TO authenticated;

-- 7. Privileged RPCs (Consistent Lock Order: organizations FOR UPDATE -> organization_members ORDER BY id ASC FOR UPDATE)

CREATE OR REPLACE FUNCTION public.create_organization(
  p_name text,
  p_slug text
)
RETURNS public.organizations
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_org public.organizations;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  INSERT INTO public.organizations (name, slug, plan_tier, status, created_by)
  VALUES (btrim(p_name), lower(btrim(p_slug)), 'basic', 'Active', v_uid)
  RETURNING * INTO v_org;

  INSERT INTO public.organization_members (organization_id, user_id, role, status)
  VALUES (v_org.id, v_uid, 'owner', 'Active');

  RETURN v_org;
END;
$$;

REVOKE ALL ON FUNCTION public.create_organization(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_organization(text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.promote_member_to_owner(
  p_organization_id uuid,
  p_member_id uuid
)
RETURNS public.organization_members
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_target public.organization_members;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  -- Lock order: 1) organizations FOR UPDATE, 2) organization_members id ASC FOR UPDATE
  PERFORM id FROM public.organizations WHERE id = p_organization_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Organization % not found', p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  PERFORM id FROM public.organization_members WHERE organization_id = p_organization_id ORDER BY id ASC FOR UPDATE;

  IF NOT EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE organization_id = p_organization_id
      AND user_id = v_uid
      AND role = 'owner'
      AND status = 'Active'
  ) THEN
    RAISE EXCEPTION 'Only an active organization owner may promote a member to owner'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT * INTO v_target
  FROM public.organization_members
  WHERE id = p_member_id
    AND organization_id = p_organization_id
    AND status = 'Active';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target member % is not an active member of organization %', p_member_id, p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  UPDATE public.organization_members
  SET role = 'owner'
  WHERE id = v_target.id
  RETURNING * INTO v_target;

  RETURN v_target;
END;
$$;

REVOKE ALL ON FUNCTION public.promote_member_to_owner(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.promote_member_to_owner(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.demote_or_deactivate_owner(
  p_organization_id uuid,
  p_owner_member_id uuid,
  p_new_role text DEFAULT 'admin',
  p_new_status text DEFAULT 'Active'
)
RETURNS public.organization_members
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_target public.organization_members;
  v_remaining_owners integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF p_new_role IS NULL OR p_new_role NOT IN ('owner', 'admin', 'manager', 'caretaker') THEN
    RAISE EXCEPTION 'Invalid target role: %', COALESCE(p_new_role, '<NULL>')
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  IF p_new_status IS NULL OR p_new_status NOT IN ('Active', 'Inactive', 'Suspended') THEN
    RAISE EXCEPTION 'Invalid target status: %', COALESCE(p_new_status, '<NULL>')
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  -- Lock order: 1) organizations FOR UPDATE, 2) organization_members id ASC FOR UPDATE
  PERFORM id FROM public.organizations WHERE id = p_organization_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Organization % not found', p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  PERFORM id FROM public.organization_members WHERE organization_id = p_organization_id ORDER BY id ASC FOR UPDATE;

  IF NOT EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE organization_id = p_organization_id
      AND user_id = v_uid
      AND role = 'owner'
      AND status = 'Active'
  ) THEN
    RAISE EXCEPTION 'Only an active organization owner may demote or deactivate an owner'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT * INTO v_target
  FROM public.organization_members
  WHERE id = p_owner_member_id
    AND organization_id = p_organization_id
    AND role = 'owner';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target owner member % not found in organization %', p_owner_member_id, p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  IF v_target.status = 'Active' AND (p_new_role <> 'owner' OR p_new_status <> 'Active') THEN
    SELECT count(*) INTO v_remaining_owners
    FROM public.organization_members
    WHERE organization_id = p_organization_id
      AND role = 'owner'
      AND status = 'Active'
      AND id <> v_target.id;

    IF v_remaining_owners = 0 THEN
      RAISE EXCEPTION 'Cannot demote or deactivate the last active owner of organization %', p_organization_id
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  UPDATE public.organization_members
  SET role = p_new_role,
      status = p_new_status
  WHERE id = v_target.id
  RETURNING * INTO v_target;

  RETURN v_target;
END;
$$;

REVOKE ALL ON FUNCTION public.demote_or_deactivate_owner(uuid, uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.demote_or_deactivate_owner(uuid, uuid, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.remove_organization_owner(
  p_organization_id uuid,
  p_owner_member_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_target public.organization_members;
  v_remaining_owners integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  -- Lock order: 1) organizations FOR UPDATE, 2) organization_members id ASC FOR UPDATE
  PERFORM id FROM public.organizations WHERE id = p_organization_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Organization % not found', p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  PERFORM id FROM public.organization_members WHERE organization_id = p_organization_id ORDER BY id ASC FOR UPDATE;

  IF NOT EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE organization_id = p_organization_id
      AND user_id = v_uid
      AND role = 'owner'
      AND status = 'Active'
  ) THEN
    RAISE EXCEPTION 'Only an active organization owner may remove an owner'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT * INTO v_target
  FROM public.organization_members
  WHERE id = p_owner_member_id
    AND organization_id = p_organization_id
    AND role = 'owner';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target owner member % not found in organization %', p_owner_member_id, p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  IF v_target.status = 'Active' THEN
    SELECT count(*) INTO v_remaining_owners
    FROM public.organization_members
    WHERE organization_id = p_organization_id
      AND role = 'owner'
      AND status = 'Active'
      AND id <> v_target.id;

    IF v_remaining_owners = 0 THEN
      RAISE EXCEPTION 'Cannot remove the last active owner of organization %', p_organization_id
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  DELETE FROM public.organization_members WHERE id = v_target.id;
END;
$$;

REVOKE ALL ON FUNCTION public.remove_organization_owner(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.remove_organization_owner(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.transfer_organization_ownership(
  p_organization_id uuid,
  p_new_owner_member_id uuid,
  p_reason text DEFAULT NULL
)
RETURNS public.organization_ownership_audit
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_prev_owner public.organization_members;
  v_new_owner public.organization_members;
  v_audit public.organization_ownership_audit;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  -- Lock order: 1) organizations FOR UPDATE, 2) organization_members id ASC FOR UPDATE
  PERFORM id FROM public.organizations WHERE id = p_organization_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Organization % not found', p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  PERFORM id FROM public.organization_members WHERE organization_id = p_organization_id ORDER BY id ASC FOR UPDATE;

  SELECT * INTO v_prev_owner
  FROM public.organization_members
  WHERE organization_id = p_organization_id
    AND user_id = v_uid
    AND role = 'owner'
    AND status = 'Active';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Only an active organization owner may transfer ownership'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT * INTO v_new_owner
  FROM public.organization_members
  WHERE id = p_new_owner_member_id
    AND organization_id = p_organization_id
    AND status = 'Active';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target member % is not an active member of organization %', p_new_owner_member_id, p_organization_id
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  IF v_new_owner.id = v_prev_owner.id THEN
    RAISE EXCEPTION 'Cannot transfer ownership to the same member'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  -- Promote new owner first so active owner count never drops to 0
  IF v_new_owner.role <> 'owner' THEN
    UPDATE public.organization_members
    SET role = 'owner'
    WHERE id = v_new_owner.id;
  END IF;

  -- Demote previous owner to admin
  UPDATE public.organization_members
  SET role = 'admin'
  WHERE id = v_prev_owner.id;

  INSERT INTO public.organization_ownership_audit (
    organization_id,
    previous_owner_member_id,
    new_owner_member_id,
    transferred_by,
    reason
  )
  VALUES (
    p_organization_id,
    v_prev_owner.id,
    v_new_owner.id,
    v_uid,
    p_reason
  )
  RETURNING * INTO v_audit;

  RETURN v_audit;
END;
$$;

REVOKE ALL ON FUNCTION public.transfer_organization_ownership(uuid, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.transfer_organization_ownership(uuid, uuid, text) TO authenticated;

COMMIT;
