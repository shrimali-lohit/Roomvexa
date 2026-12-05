export type LegalDocumentId =
  | "terms"
  | "privacy"
  | "owner-agreement"
  | "dpa"
  | "refund"
  | "aup"
  | "ai-disclaimer"
  | "security";

export type LegalDocumentStatus = "Draft" | "Published";

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalVersionEntry {
  version: string;
  effectiveDate: string;
  updatedAt: string;
  summary: string;
  updatedBy: string;
}

export interface LegalDocument {
  id: LegalDocumentId;
  title: string;
  shortDescription: string;
  version: string;
  effectiveDate: string;
  lastUpdated: string;
  status: LegalDocumentStatus;
  sections: LegalSection[];
  versionHistory: LegalVersionEntry[];
}

export interface LegalBusinessConfig {
  legalBusinessName: string;
  businessAddress: string;
  supportEmail: string;
  privacyContact: string;
  legalContact: string;
  governingJurisdiction: string;
}

export interface SecurityChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  notes: string;
}

export interface LegalAcceptanceRecord {
  id: string;
  userId: string;
  documentId: LegalDocumentId;
  documentTitle: string;
  documentVersion: string;
  acceptedAt: string;
  consentType: "owner_signup" | "resident_portal" | "policy_reacceptance";
  accountContext: string;
}
