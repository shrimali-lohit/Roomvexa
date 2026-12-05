-- Roomvexa Legal, Compliance & Trust Center Schema
-- Note: Draft migration for review; do not execute against frozen TEST database.

CREATE TABLE IF NOT EXISTS public.legal_documents (
  id text PRIMARY KEY,
  title text NOT NULL,
  short_description text NOT NULL,
  current_version text NOT NULL DEFAULT '1.0.0-draft',
  effective_date date,
  status text NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Published')),
  sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.legal_document_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id text NOT NULL REFERENCES public.legal_documents(id) ON DELETE CASCADE,
  version text NOT NULL,
  effective_date date,
  summary text NOT NULL DEFAULT '',
  sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (document_id, version)
);

CREATE TABLE IF NOT EXISTS public.legal_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id uuid REFERENCES public.organizations(id) ON DELETE SET NULL,
  document_id text NOT NULL REFERENCES public.legal_documents(id) ON DELETE RESTRICT,
  document_version text NOT NULL,
  consent_type text NOT NULL CHECK (consent_type IN ('owner_signup', 'resident_portal', 'policy_reacceptance')),
  account_context text NOT NULL DEFAULT '',
  accepted_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.legal_admin_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid UNIQUE REFERENCES public.organizations(id) ON DELETE CASCADE,
  legal_business_name text NOT NULL DEFAULT '[Legal Business Name - Configure]',
  business_address text NOT NULL DEFAULT '[Registered Business Address - Configure]',
  support_email text NOT NULL DEFAULT '[support@example.com - Configure]',
  privacy_contact text NOT NULL DEFAULT '[privacy@example.com - Configure]',
  legal_contact text NOT NULL DEFAULT '[legal@example.com - Configure]',
  governing_jurisdiction text NOT NULL DEFAULT '[City/State, India - Configure after legal review]',
  updated_by uuid REFERENCES auth.users(id),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.security_checklist_items (
  id text PRIMARY KEY,
  organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
  label text NOT NULL,
  checked boolean NOT NULL DEFAULT false,
  notes text NOT NULL DEFAULT '',
  updated_by uuid REFERENCES auth.users(id),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.legal_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_acceptances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_admin_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_checklist_items ENABLE ROW LEVEL SECURITY;

-- Published documents & versions are readable by authenticated users
CREATE POLICY legal_docs_read_published ON public.legal_documents
  FOR SELECT TO authenticated
  USING (status = 'Published' OR EXISTS (
    SELECT 1 FROM public.organization_members om
    WHERE om.user_id = auth.uid() AND om.role IN ('owner', 'admin') AND om.status = 'Active'
  ));

CREATE POLICY legal_versions_read ON public.legal_document_versions
  FOR SELECT TO authenticated
  USING (true);

-- Acceptance records: users can insert & read only their own immutable records
CREATE POLICY legal_acceptances_insert_own ON public.legal_acceptances
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY legal_acceptances_select_own ON public.legal_acceptances
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY legal_acceptances_deny_update ON public.legal_acceptances
  FOR UPDATE TO authenticated
  USING (false);

CREATE POLICY legal_acceptances_deny_delete ON public.legal_acceptances
  FOR DELETE TO authenticated
  USING (false);

-- Admin settings & security checklist restricted to active org owners/admins
CREATE POLICY legal_admin_settings_select ON public.legal_admin_settings
  FOR SELECT TO authenticated
  USING (organization_id IS NULL OR public.is_org_member(organization_id));

CREATE POLICY legal_admin_settings_manage ON public.legal_admin_settings
  FOR ALL TO authenticated
  USING (organization_id IS NOT NULL AND public.is_org_admin_or_owner(organization_id))
  WITH CHECK (organization_id IS NOT NULL AND public.is_org_admin_or_owner(organization_id));

CREATE POLICY security_checklist_manage ON public.security_checklist_items
  FOR ALL TO authenticated
  USING (organization_id IS NOT NULL AND public.is_org_admin_or_owner(organization_id))
  WITH CHECK (organization_id IS NOT NULL AND public.is_org_admin_or_owner(organization_id));
