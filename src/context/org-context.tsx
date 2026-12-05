"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import {
  disconnectedOrgMembersService,
  OrgMembersService,
} from "@/services/org-members-service";
import { createSupabaseOrgMembersService } from "@/services/supabase-org-members-service";
import { Organization, OrganizationMember, OrgRole } from "@/types/org";

const SELECTED_ORG_STORAGE_KEY = "roomvexa_selected_org_id";

export interface OrgContextValue {
  organizationId: string | null;
  organization: Organization | null;
  organizations: Organization[];
  currentMember: OrganizationMember | null;
  role: OrgRole | null;
  userId: string | null;
  loading: boolean;
  error: string | null;
  isConnected: boolean;
  service: OrgMembersService;
  selectOrganization: (organizationId: string) => Promise<void>;
  refreshOrgContext: (preferredOrgId?: string) => Promise<boolean>;
  clearOrgContext: () => void;
}

const DEFAULT_ORG_CONTEXT: OrgContextValue = {
  organizationId: null,
  organization: null,
  organizations: [],
  currentMember: null,
  role: null,
  userId: null,
  loading: false,
  error: null,
  isConnected: false,
  service: disconnectedOrgMembersService,
  selectOrganization: async () => {},
  refreshOrgContext: async () => false,
  clearOrgContext: () => {},
};

const OrgContext = createContext<OrgContextValue>(DEFAULT_ORG_CONTEXT);

function readStoredOrgId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(SELECTED_ORG_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredOrgId(orgId: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (orgId) {
      window.localStorage.setItem(SELECTED_ORG_STORAGE_KEY, orgId);
    } else {
      window.localStorage.removeItem(SELECTED_ORG_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors in restricted environments.
  }
}

export function OrgProvider({
  children,
  service,
}: {
  children: React.ReactNode;
  service?: OrgMembersService;
}) {
  const resolved = useMemo<{
    supabase: SupabaseClient | null;
    service: OrgMembersService;
    initError: string | null;
  }>(() => {
    if (service) {
      if (service.mode === "disconnected") {
        return { supabase: null, service, initError: null };
      }
      try {
        return { supabase: createClient(), service, initError: null };
      } catch (err) {
        return {
          supabase: null,
          service,
          initError:
            err instanceof Error
              ? err.message
              : "Failed to initialize Supabase client.",
        };
      }
    }

    try {
      const client = createClient();
      return {
        supabase: client,
        service: createSupabaseOrgMembersService(client),
        initError: null,
      };
    } catch (err) {
      return {
        supabase: null,
        service: disconnectedOrgMembersService,
        initError:
          err instanceof Error
            ? err.message
            : "Failed to initialize Supabase client.",
      };
    }
  }, [service]);

  const activeService = resolved.service;
  const supabase = resolved.supabase;
  const isConnected = activeService.mode === "supabase" && supabase !== null;

  const [userId, setUserId] = useState<string | null>(null);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [currentMember, setCurrentMember] = useState<OrganizationMember | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(isConnected);
  const [error, setError] = useState<string | null>(resolved.initError);

  const selectedOrgIdRef = useRef<string | null>(null);
  const requestSeqRef = useRef<number>(0);

  const clearOrgContext = useCallback(() => {
    requestSeqRef.current += 1;
    selectedOrgIdRef.current = null;
    writeStoredOrgId(null);
    setUserId(null);
    setOrganizations([]);
    setOrganization(null);
    setCurrentMember(null);
    setError(null);
    setLoading(false);
  }, []);

  const loadForUser = useCallback(
    async (
      authUserId: string | null,
      preferredOrgId?: string | null
    ): Promise<boolean> => {
      const seq = ++requestSeqRef.current;

      if (!isConnected || !authUserId) {
        if (seq === requestSeqRef.current) {
          selectedOrgIdRef.current = null;
          setUserId(null);
          setOrganizations([]);
          setOrganization(null);
          setCurrentMember(null);
          setError(resolved.initError);
          setLoading(false);
        }
        return false;
      }

      setUserId(authUserId);
      setError(null);

      const orgsResult = await activeService.listOrganizations();
      if (seq !== requestSeqRef.current) return false;

      if (!orgsResult.ok) {
        setOrganizations([]);
        setOrganization(null);
        setCurrentMember(null);
        setError(orgsResult.error);
        setLoading(false);
        return false;
      }

      const orgList = orgsResult.data;
      setOrganizations(orgList);

      if (orgList.length === 0) {
        selectedOrgIdRef.current = null;
        writeStoredOrgId(null);
        setOrganization(null);
        setCurrentMember(null);
        setError(null);
        setLoading(false);
        return !preferredOrgId;
      }

      let chosenOrg: Organization | undefined;
      if (preferredOrgId) {
        chosenOrg = orgList.find((org) => org.id === preferredOrgId);
        if (!chosenOrg) {
          setError("Requested organization is not available.");
          setLoading(false);
          return false;
        }
      } else {
        const candidateId = selectedOrgIdRef.current ?? readStoredOrgId();
        chosenOrg =
          orgList.find((org) => org.id === candidateId) ?? orgList[0];
      }

      selectedOrgIdRef.current = chosenOrg.id;
      writeStoredOrgId(chosenOrg.id);
      setOrganization(chosenOrg);

      const membersResult = await activeService.listMembers(chosenOrg.id);
      if (seq !== requestSeqRef.current) return false;

      if (!membersResult.ok) {
        setCurrentMember(null);
        setError(membersResult.error);
        setLoading(false);
        return false;
      }

      const myMembership =
        membersResult.data.find((member) => member.userId === authUserId) ??
        null;

      setCurrentMember(myMembership);
      setError(null);
      setLoading(false);
      return true;
    },
    [activeService, isConnected, resolved.initError]
  );

  const refreshOrgContext = useCallback(
    async (preferredOrgId?: string): Promise<boolean> => {
      if (!isConnected || !supabase) {
        setLoading(false);
        return false;
      }

      setLoading(true);
      setError(null);

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) {
          // Missing session is a normal unauthenticated state, not a fatal error.
          if (authError.name === "AuthSessionMissingError") {
            await loadForUser(null);
            return false;
          }
          setError(authError.message);
          setLoading(false);
          return false;
        }

        return await loadForUser(user?.id ?? null, preferredOrgId);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load organization context."
        );
        setLoading(false);
        return false;
      }
    },
    [isConnected, loadForUser, supabase]
  );

  const selectOrganization = useCallback(
    async (targetOrganizationId: string) => {
      if (!isConnected || !userId) return;

      const targetOrg = organizations.find(
        (org) => org.id === targetOrganizationId
      );
      if (!targetOrg) {
        setError("Selected organization is not available.");
        return;
      }

      const seq = ++requestSeqRef.current;
      selectedOrgIdRef.current = targetOrg.id;
      writeStoredOrgId(targetOrg.id);
      setOrganization(targetOrg);
      setLoading(true);
      setError(null);

      const membersResult = await activeService.listMembers(targetOrg.id);
      if (seq !== requestSeqRef.current) return;

      if (!membersResult.ok) {
        setCurrentMember(null);
        setError(membersResult.error);
        setLoading(false);
        return;
      }

      const myMembership =
        membersResult.data.find((member) => member.userId === userId) ?? null;

      setCurrentMember(myMembership);
      setError(null);
      setLoading(false);
    },
    [activeService, isConnected, organizations, userId]
  );

  useEffect(() => {
    if (!isConnected || !supabase) return;

    let cancelled = false;

    const bootstrap = async () => {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (cancelled) return;

        if (authError) {
          if (authError.name === "AuthSessionMissingError") {
            await loadForUser(null);
            return;
          }
          setError(authError.message);
          setLoading(false);
          return;
        }

        await loadForUser(user?.id ?? null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to initialize organization context."
        );
        setLoading(false);
      }
    };

    void bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (cancelled) return;
      const nextUserId = session?.user?.id ?? null;
      if (!nextUserId) {
        clearOrgContext();
        return;
      }
      setLoading(true);
      void loadForUser(nextUserId);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [clearOrgContext, isConnected, loadForUser, supabase]);

  const value = useMemo<OrgContextValue>(
    () => ({
      organizationId: organization?.id ?? null,
      organization,
      organizations,
      currentMember,
      role: currentMember?.status === "Active" ? currentMember.role : null,
      userId,
      loading,
      error,
      isConnected,
      service: activeService,
      selectOrganization,
      refreshOrgContext,
      clearOrgContext,
    }),
    [
      organization,
      organizations,
      currentMember,
      userId,
      loading,
      error,
      isConnected,
      activeService,
      selectOrganization,
      refreshOrgContext,
      clearOrgContext,
    ]
  );

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}

export function useOrgContext(): OrgContextValue {
  return useContext(OrgContext);
}
