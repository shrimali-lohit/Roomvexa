"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  DEFAULT_LEGAL_BUSINESS_CONFIG,
  INITIAL_LEGAL_DOCUMENTS,
  INITIAL_SECURITY_CHECKLIST,
} from "@/data/legal-documents";
import { useOrgContext } from "@/context/org-context";
import type {
  LegalAcceptanceRecord,
  LegalBusinessConfig,
  LegalDocument,
  LegalDocumentId,
  LegalDocumentStatus,
  SecurityChecklistItem,
} from "@/types/legal";

const STORAGE_DOCS_KEY = "roomvexa_legal_docs_v1";
const STORAGE_CONFIG_KEY = "roomvexa_legal_config_v1";
const STORAGE_CHECKLIST_KEY = "roomvexa_legal_checklist_v1";
const STORAGE_ACCEPTANCES_KEY = "roomvexa_legal_acceptances_v1";

export interface LegalContextValue {
  documents: LegalDocument[];
  businessConfig: LegalBusinessConfig;
  checklist: SecurityChecklistItem[];
  acceptances: LegalAcceptanceRecord[];
  canAdminEdit: boolean;
  updateDocument: (
    id: LegalDocumentId,
    patch: {
      title?: string;
      shortDescription?: string;
      version?: string;
      effectiveDate?: string;
      status?: LegalDocumentStatus;
      changeSummary?: string;
    }
  ) => { ok: boolean; error?: string };
  togglePublishStatus: (id: LegalDocumentId) => {
    ok: boolean;
    error?: string;
  };
  updateBusinessConfig: (next: LegalBusinessConfig) => {
    ok: boolean;
    error?: string;
  };
  toggleChecklistItem: (itemId: string) => {
    ok: boolean;
    error?: string;
  };
  recordAcceptance: (input: {
    userId: string;
    documentIds: LegalDocumentId[];
    consentType: LegalAcceptanceRecord["consentType"];
    accountContext: string;
  }) => void;
}

const LegalContext = createContext<LegalContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

export function LegalProvider({ children }: { children: React.ReactNode }) {
  const { isConnected, organization, role } = useOrgContext();

  const [documents, setDocuments] = useState<LegalDocument[]>(
    INITIAL_LEGAL_DOCUMENTS
  );
  const [businessConfig, setBusinessConfig] = useState<LegalBusinessConfig>(
    DEFAULT_LEGAL_BUSINESS_CONFIG
  );
  const [checklist, setChecklist] = useState<SecurityChecklistItem[]>(
    INITIAL_SECURITY_CHECKLIST
  );
  const [acceptances, setAcceptances] = useState<LegalAcceptanceRecord[]>([]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDocuments(readStorage(STORAGE_DOCS_KEY, INITIAL_LEGAL_DOCUMENTS));
      setBusinessConfig(
        readStorage(STORAGE_CONFIG_KEY, DEFAULT_LEGAL_BUSINESS_CONFIG)
      );
      setChecklist(
        readStorage(STORAGE_CHECKLIST_KEY, INITIAL_SECURITY_CHECKLIST)
      );
      setAcceptances(readStorage(STORAGE_ACCEPTANCES_KEY, []));
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // In live org mode, require owner/admin; in local unauthenticated preview, allow admin preview
  const canAdminEdit =
    isConnected && organization
      ? role === "owner" || role === "admin"
      : true;

  const updateDocument = useCallback<LegalContextValue["updateDocument"]>(
    (id, patch) => {
      if (!canAdminEdit) {
        return {
          ok: false,
          error: "Only organization Owners or Admins can edit legal documents.",
        };
      }
      const today = new Date().toISOString().slice(0, 10);
      setDocuments((prev) => {
        const next = prev.map((doc) => {
          if (doc.id !== id) return doc;
          const nextVersion = patch.version?.trim() || doc.version;
          const nextEffective = patch.effectiveDate?.trim() || doc.effectiveDate;
          const versionChanged = nextVersion !== doc.version;
          const nextHistory = versionChanged
            ? [
                {
                  version: nextVersion,
                  effectiveDate: nextEffective,
                  updatedAt: today,
                  summary:
                    patch.changeSummary?.trim() ||
                    "Updated legal document metadata/version.",
                  updatedBy: "Administrator",
                },
                ...doc.versionHistory,
              ]
            : doc.versionHistory;

          return {
            ...doc,
            title: patch.title?.trim() || doc.title,
            shortDescription:
              patch.shortDescription?.trim() || doc.shortDescription,
            version: nextVersion,
            effectiveDate: nextEffective,
            lastUpdated: today,
            status: patch.status ?? doc.status,
            versionHistory: nextHistory,
          };
        });
        writeStorage(STORAGE_DOCS_KEY, next);
        return next;
      });
      return { ok: true };
    },
    [canAdminEdit]
  );

  const togglePublishStatus = useCallback<
    LegalContextValue["togglePublishStatus"]
  >(
    (id) => {
      if (!canAdminEdit) {
        return {
          ok: false,
          error:
            "Only organization Owners or Admins can publish or unpublish legal documents.",
        };
      }
      const today = new Date().toISOString().slice(0, 10);
      setDocuments((prev) => {
        const next = prev.map((doc) =>
          doc.id === id
            ? {
                ...doc,
                status: (doc.status === "Published"
                  ? "Draft"
                  : "Published") as LegalDocumentStatus,
                lastUpdated: today,
              }
            : doc
        );
        writeStorage(STORAGE_DOCS_KEY, next);
        return next;
      });
      return { ok: true };
    },
    [canAdminEdit]
  );

  const updateBusinessConfig = useCallback<
    LegalContextValue["updateBusinessConfig"]
  >(
    (nextConfig) => {
      if (!canAdminEdit) {
        return {
          ok: false,
          error:
            "Only organization Owners or Admins can update legal configuration.",
        };
      }
      setBusinessConfig(nextConfig);
      writeStorage(STORAGE_CONFIG_KEY, nextConfig);
      return { ok: true };
    },
    [canAdminEdit]
  );

  const toggleChecklistItem = useCallback<
    LegalContextValue["toggleChecklistItem"]
  >(
    (itemId) => {
      if (!canAdminEdit) {
        return {
          ok: false,
          error:
            "Only organization Owners or Admins can update the security checklist.",
        };
      }
      setChecklist((prev) => {
        const next = prev.map((item) =>
          item.id === itemId ? { ...item, checked: !item.checked } : item
        );
        writeStorage(STORAGE_CHECKLIST_KEY, next);
        return next;
      });
      return { ok: true };
    },
    [canAdminEdit]
  );

  const recordAcceptance = useCallback<LegalContextValue["recordAcceptance"]>(
    (input) => {
      const nowIso = new Date().toISOString();
      const newRecords: LegalAcceptanceRecord[] = input.documentIds.map(
        (docId) => {
          const doc = documents.find((d) => d.id === docId);
          return {
            id: `acc-${Date.now()}-${docId}`,
            userId: input.userId,
            documentId: docId,
            documentTitle: doc?.title ?? docId,
            documentVersion: doc?.version ?? "1.0.0-draft",
            acceptedAt: nowIso,
            consentType: input.consentType,
            accountContext: input.accountContext,
          };
        }
      );

      setAcceptances((prev) => {
        const next = [...newRecords, ...prev];
        writeStorage(STORAGE_ACCEPTANCES_KEY, next);
        return next;
      });
    },
    [documents]
  );

  return (
    <LegalContext.Provider
      value={{
        documents,
        businessConfig,
        checklist,
        acceptances,
        canAdminEdit,
        updateDocument,
        togglePublishStatus,
        updateBusinessConfig,
        toggleChecklistItem,
        recordAcceptance,
      }}
    >
      {children}
    </LegalContext.Provider>
  );
}

export function useLegalContext(): LegalContextValue {
  const ctx = useContext(LegalContext);
  if (!ctx) {
    throw new Error("useLegalContext must be used inside LegalProvider");
  }
  return ctx;
}
