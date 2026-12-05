import type {
  LegalBusinessConfig,
  LegalDocument,
  SecurityChecklistItem,
} from "@/types/legal";

export const DEFAULT_LEGAL_BUSINESS_CONFIG: LegalBusinessConfig = {
  legalBusinessName: "[Legal Business Name — Configure in Admin Settings]",
  businessAddress: "[Registered Business Address, India — Configure]",
  supportEmail: "[support@yourdomain.com — Configure]",
  privacyContact: "[privacy@yourdomain.com — Configure]",
  legalContact: "[legal@yourdomain.com — Configure]",
  governingJurisdiction:
    "[City / State, India — To be configured after legal review]",
};

export const INITIAL_SECURITY_CHECKLIST: SecurityChecklistItem[] = [
  {
    id: "rls-configured",
    label: "Row Level Security configured",
    checked: true,
    notes: "Enabled on Phase 3.2A/3.2B organization RBAC tables; pending for operational PG tables.",
  },
  {
    id: "tenant-isolation",
    label: "Tenant isolation tested",
    checked: false,
    notes: "Requires multi-tenant PG operational tables before end-to-end isolation verification.",
  },
  {
    id: "api-keys-server",
    label: "API keys server-side",
    checked: false,
    notes: "No custom server-side payment/AI/WhatsApp API routes are connected yet.",
  },
  {
    id: "auth-verified",
    label: "Authentication verified",
    checked: true,
    notes: "Supabase Auth flows (/login, /signup, /verify-phone) implemented; owner route middleware pending.",
  },
  {
    id: "webhook-signatures",
    label: "Webhook signatures verified",
    checked: false,
    notes: "Payment gateway & WhatsApp webhook endpoints are not yet connected.",
  },
  {
    id: "backups-configured",
    label: "Backups configured",
    checked: false,
    notes: "Verify automated Supabase project backups before production launch.",
  },
  {
    id: "access-permissions",
    label: "Access permissions reviewed",
    checked: true,
    notes: "Organization RBAC roles (owner, admin, manager, caretaker) & security-definer RPCs reviewed.",
  },
  {
    id: "rate-limiting",
    label: "Rate limiting configured",
    checked: false,
    notes: "Configure API & auth rate limiting at edge/gateway before launch.",
  },
  {
    id: "audit-logs",
    label: "Audit logs enabled",
    checked: true,
    notes: "organization_ownership_audit and organization_member_audit tables active for RBAC.",
  },
  {
    id: "data-deletion",
    label: "Data deletion tested",
    checked: false,
    notes: "Account & resident data deletion workflows require end-to-end testing after live DB wiring.",
  },
];

export const INITIAL_LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    id: "terms",
    title: "Terms & Conditions",
    shortDescription:
      "Platform access terms, subscription rules, acceptable use, liability limits, and Indian governing law (Draft).",
    version: "1.0.0-draft",
    effectiveDate: "Pending Legal Review",
    lastUpdated: "2026-11-27",
    status: "Draft",
    versionHistory: [
      {
        version: "1.0.0-draft",
        effectiveDate: "Pending Legal Review",
        updatedAt: "2026-11-27",
        summary: "Initial draft created for legal counsel review.",
        updatedBy: "Platform Administrator",
      },
    ],
    sections: [
      {
        id: "introduction",
        heading: "1. Introduction",
        paragraphs: [
          "DRAFT NOTICE: This document is a preliminary draft and must be reviewed and approved by a qualified Indian lawyer before public launch.",
          "Roomvexa is a software-as-a-service (SaaS) platform designed to help PG owners, property operators, and accommodation managers manage their operations digitally.",
        ],
        bullets: [
          "Property and room management",
          "Resident management",
          "Rent tracking and payment records",
          "Maintenance requests and complaints",
          "Notifications and reporting",
          "WhatsApp automation (where enabled and configured)",
          "AI-assisted support tools",
          "Subscription management",
        ],
      },
      {
        id: "account-registration",
        heading: "2. Account Registration",
        paragraphs: [
          "To access Roomvexa Owner or Staff portals, you must register an account and maintain accurate workspace information.",
        ],
        bullets: [
          "Provide accurate and current information during registration.",
          "Maintain the confidentiality of account credentials and OTPs.",
          "Notify Roomvexa immediately if unauthorized access is suspected.",
          "Ensure you have authority to create accounts on behalf of your business or organization.",
          "Do not create accounts using false, misleading, or impersonated information.",
        ],
      },
      {
        id: "saas-service",
        heading: "3. SaaS Service Scope",
        paragraphs: [
          "Roomvexa provides digital software tools only. Roomvexa does not own, operate, lease, sublease, inspect, or manage any physical PG, hostel, co-living, or rental properties managed by its customers.",
          "PG owners and property operators remain solely responsible for their properties, accommodation services, residents, staff conduct, local statutory compliance, and business operations.",
        ],
      },
      {
        id: "subscription-plans",
        heading: "4. Subscription Plans",
        paragraphs: [
          "Roomvexa offers tiered SaaS plans (such as Basic, Growth, and AI Pro) on monthly or annual billing cycles, along with trial periods where explicitly offered.",
          "Plan limits (such as property counts, bed limits, messaging quotas, and AI usage limits) and feature availability vary by tier. Customers must review their selected plan details before subscribing, upgrading, or downgrading.",
        ],
      },
      {
        id: "payments",
        heading: "5. Payments & Billing",
        paragraphs: [
          "Subscription charges are billed in advance according to the chosen monthly or annual cycle and processed through authorized third-party payment gateways. Applicable taxes (including GST, where applicable) are shown at checkout or on invoices.",
          "If recurring billing is enabled, renewal dates and amounts are visible in Billing & Subscription. Failed payments may result in retry attempts or temporary feature restrictions. Invoices are made available when live billing integration is active. Roomvexa does not store raw card numbers or CVV credentials.",
        ],
      },
      {
        id: "account-suspension",
        heading: "6. Account Suspension",
        paragraphs: [
          "Roomvexa may restrict, suspend, or terminate access to an account or organization (with prior notice where reasonably possible, except in urgent security or legal situations) for:",
        ],
        bullets: [
          "Suspected fraud or financial manipulation",
          "Platform abuse or spam",
          "Unauthorized access or security risks",
          "Illegal activities or regulatory violations",
          "Non-payment of overdue subscription fees",
          "Material violations of these Terms or the Acceptable Use Policy",
        ],
      },
      {
        id: "intellectual-property",
        heading: "7. Intellectual Property",
        paragraphs: [
          "All Roomvexa software, UI design, branding, source code, documentation, and platform features remain the exclusive intellectual property of Roomvexa and its licensors. Customers receive a limited, non-exclusive, non-transferable right to use the platform during an active subscription.",
        ],
      },
      {
        id: "limitation-of-liability",
        heading: "8. Limitation of Liability",
        paragraphs: [
          "Subject to applicable Indian law, Roomvexa acts strictly as a software provider and is not liable for physical property management, tenant or rent disputes between PG owners and residents, property damage, accommodation quality, owner or tenant conduct, third-party payment gateway failures, internet/telecom outages, third-party integrations, or decisions made solely based on automated AI responses.",
          "Nothing in these Terms excludes or limits liability that cannot lawfully be excluded under applicable law.",
        ],
      },
      {
        id: "termination",
        heading: "9. Termination & Data Handling",
        paragraphs: [
          "Customers may cancel their subscription or request account closure as described in the Refund & Cancellation Policy. Roomvexa may terminate access for uncured material breach or prolonged non-payment.",
          "Upon termination or subscription expiry, customers may export supported operational data (such as CSV exports) prior to account archival/deletion, subject to statutory retention obligations.",
        ],
      },
      {
        id: "governing-law",
        heading: "10. Governing Law & Jurisdiction",
        paragraphs: [
          "These Terms are governed by the laws of India. Subject to applicable consumer and statutory protections, courts at the configured Governing Jurisdiction ([City / State, India — To be configured after legal review]) shall have jurisdiction over disputes arising under these Terms.",
        ],
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy Policy",
    shortDescription:
      "How Roomvexa collects, uses, secures, and retains account, property, resident, and AI data (DPDP-aligned Draft).",
    version: "1.0.0-draft",
    effectiveDate: "Pending Legal Review",
    lastUpdated: "2026-11-27",
    status: "Draft",
    versionHistory: [
      {
        version: "1.0.0-draft",
        effectiveDate: "Pending Legal Review",
        updatedAt: "2026-11-27",
        summary: "Initial draft aligned with Indian DPDP principles for legal review.",
        updatedBy: "Platform Administrator",
      },
    ],
    sections: [
      {
        id: "info-collected",
        heading: "1. Information We Collect",
        paragraphs: [
          "DRAFT NOTICE: Designed with India's Digital Personal Data Protection (DPDP) framework in mind, subject to formal legal verification prior to publication.",
        ],
        bullets: [
          "Account Information: Name, email address, mobile number, business/organization name, securely hashed/managed credentials, and subscription details.",
          "Property Information: PG/property names, addresses, room and bed configurations, occupancy counts, and listed facilities.",
          "Resident Information (per PG owner configuration): Resident name, phone number, room/bed assignment, move-in/move-out dates, rent and deposit records, payment status, complaints, maintenance requests, and communication history. Roomvexa discourages unnecessary collection of Aadhaar or highly sensitive identity documents; where collected, owners must ensure lawful basis and secure handling.",
          "Payment Information: Subscription and rent payment metadata processed via authorized payment providers. Roomvexa does not store complete card numbers or CVV codes.",
        ],
      },
      {
        id: "why-we-use",
        heading: "2. Why We Use Information",
        paragraphs: ["We process collected information strictly to:"],
        bullets: [
          "Provide and operate the Roomvexa SaaS platform and Resident Portal",
          "Manage organization, staff, and resident accounts",
          "Track rent, deposits, maintenance, and operational reports",
          "Send service notifications and configured reminders",
          "Process subscription billing and issue receipts/invoices",
          "Prevent fraud, enforce RBAC, and maintain platform security",
          "Facilitate AI Copilot and Resident AI Assistant features when enabled",
        ],
      },
      {
        id: "ai-features",
        heading: "3. AI Features & Limitations",
        paragraphs: [
          "When enabled, AI Copilot (Owner) and Resident AI Assistant may process relevant, authorized workspace context to answer user queries. Only relevant context should be transmitted to configured AI providers, and AI access must respect authentication and tenant/resident permissions so users cannot access another resident's private data.",
          "AI responses may be inaccurate or incomplete and must not replace official financial, legal, emergency, or property management decisions. Data retention and model-training terms depend on the actual AI provider and enterprise agreement configured by Roomvexa.",
        ],
      },
      {
        id: "data-sharing",
        heading: "4. Data Sharing & Service Providers",
        paragraphs: [
          "Roomvexa does not sell personal data. Information may be shared only with necessary infrastructure and service subprocessors (marked configurable where not yet connected):",
        ],
        bullets: [
          "Cloud hosting and database providers (e.g., Supabase)",
          "Authorized payment gateways (configurable)",
          "Email and WhatsApp Business messaging providers (configurable)",
          "AI inference providers (configurable)",
          "Analytics and customer support tools (configurable)",
        ],
      },
      {
        id: "data-security",
        heading: "5. Data Security",
        paragraphs: [
          "Roomvexa applies authentication (Supabase Auth), role-based access control (RBAC), database Row Level Security policies on organization tables, HTTPS transport encryption, and audit logging on membership changes. Additional controls (such as automated backups and rate limiting) are tracked in the Admin Security Checklist before production launch.",
        ],
      },
      {
        id: "data-retention",
        heading: "6. Data Retention",
        paragraphs: [
          "Personal data is retained while an account remains active, and thereafter only as needed for statutory accounting, tax, dispute resolution, or security obligations, or until a valid deletion request is fulfilled (subject to backup rotation limits). Specific retention periods are configurable by the platform administrator prior to launch.",
        ],
      },
      {
        id: "user-rights",
        heading: "7. Your Rights & Privacy Contact",
        paragraphs: [
          "Individuals may contact the configured Privacy Contact to request access, correction, deletion, or withdrawal of consent (where applicable), or to raise privacy grievances under applicable Indian law.",
        ],
      },
    ],
  },
  {
    id: "owner-agreement",
    title: "PG Owner Service Agreement",
    shortDescription:
      "Commercial agreement between Roomvexa and subscribing PG owners/operators defining operational responsibilities (Draft).",
    version: "1.0.0-draft",
    effectiveDate: "Pending Legal Review",
    lastUpdated: "2026-11-27",
    status: "Draft",
    versionHistory: [
      {
        version: "1.0.0-draft",
        effectiveDate: "Pending Legal Review",
        updatedAt: "2026-11-27",
        summary: "Initial draft PG Owner Service Agreement.",
        updatedBy: "Platform Administrator",
      },
    ],
    sections: [
      {
        id: "services-provided",
        heading: "1. Services Provided",
        paragraphs: [
          "Subject to the selected subscription plan, Roomvexa grants the subscribing PG Owner / Property Operator access to software modules for property, room/bed, resident, rent ledger, maintenance, notification, reporting, WhatsApp automation, and AI features.",
        ],
      },
      {
        id: "customer-responsibilities",
        heading: "2. Customer Responsibilities",
        paragraphs: ["The PG Owner / Operator agrees to:"],
        bullets: [
          "Provide accurate property and business details and confirm authority to manage listed properties.",
          "Obtain and maintain all required local licences, trade permits, and accommodation approvals.",
          "Obtain valid resident consent or lawful basis before entering resident personal data into Roomvexa.",
          "Maintain accurate rent, deposit, and payment records and address tenant emergencies promptly.",
          "Safeguard login credentials, enforce least-privilege staff roles, and pay subscription fees on time.",
        ],
      },
      {
        id: "property-tenant-responsibility",
        heading: "3. Property & Tenant Responsibility",
        paragraphs: [
          "Roomvexa is not a landlord, property owner, broker, or party to any rental/PG agreement between a PG Owner and a resident. The PG Owner remains solely responsible for accommodation standards, rental agreements, rent/deposit collection and refunds, physical safety, police verification (where required), fire/safety compliance, resident disputes, and staff conduct.",
        ],
      },
      {
        id: "subscription-availability",
        heading: "4. Subscription & Service Availability",
        paragraphs: [
          "Subscriptions renew per the selected monthly or annual plan unless cancelled. Roomvexa uses commercially reasonable efforts to maintain availability, excluding scheduled maintenance windows and third-party network, cloud, payment, or messaging outages.",
        ],
      },
      {
        id: "ownership-termination-disputes",
        heading: "5. Data Ownership, Termination & Dispute Resolution",
        paragraphs: [
          "Business and resident data entered by the PG Owner remains the Owner's data. Either party may terminate for material breach or non-payment as outlined in the Terms & Conditions, with CSV export options available prior to closure. Disputes shall be resolved under Indian law at the configured Governing Jurisdiction, subject to final legal counsel review.",
        ],
      },
    ],
  },
  {
    id: "dpa",
    title: "Data Processing Agreement",
    shortDescription:
      "Roles of Data Fiduciary and Data Processor, security obligations, subprocessors, and breach response (Draft).",
    version: "1.0.0-draft",
    effectiveDate: "Pending Legal Review",
    lastUpdated: "2026-11-27",
    status: "Draft",
    versionHistory: [
      {
        version: "1.0.0-draft",
        effectiveDate: "Pending Legal Review",
        updatedAt: "2026-11-27",
        summary: "Initial draft DPA for PG Owners and Roomvexa.",
        updatedBy: "Platform Administrator",
      },
    ],
    sections: [
      {
        id: "roles",
        heading: "1. Data Roles (DPDP Practical Alignment)",
        paragraphs: [
          "For resident and accommodation data uploaded and managed by a PG Owner, the PG Owner generally acts as the Data Fiduciary and Roomvexa acts as a Data Processor processing data on the Owner's documented instructions.",
          "For account registration, subscription billing, platform security logs, and service administration, Roomvexa may independently act as a Data Fiduciary.",
        ],
      },
      {
        id: "scope",
        heading: "2. Processing Scope & Responsibilities",
        paragraphs: [
          "Processing covers resident profiles, contact details, property/room records, rent and payment ledgers, complaints, maintenance tickets, and communication logs.",
        ],
        bullets: [
          "Process data strictly for authorized service delivery and customer instructions.",
          "Enforce role-based access restrictions and personnel confidentiality.",
          "Disclose authorized subprocessors and assist with data subject access/correction/deletion requests.",
          "Support data export and deletion upon termination, subject to statutory retention.",
        ],
      },
      {
        id: "security-breach",
        heading: "3. Security Controls & Breach Response",
        paragraphs: [
          "Roomvexa maintains RBAC, authentication, and audit controls, with additional technical safeguards tracked in the Security Checklist.",
          "In the event of a confirmed personal data breach affecting customer data, Roomvexa will identify and contain the incident, conduct an internal investigation, notify affected PG Owners without undue delay, assist with regulatory/user notifications where legally required, and execute remediation.",
        ],
      },
    ],
  },
  {
    id: "refund",
    title: "Refund & Cancellation Policy",
    shortDescription:
      "Rules for free trials, renewals, subscription cancellation, refund eligibility, and payment failures (Draft).",
    version: "1.0.0-draft",
    effectiveDate: "Pending Legal Review",
    lastUpdated: "2026-11-27",
    status: "Draft",
    versionHistory: [
      {
        version: "1.0.0-draft",
        effectiveDate: "Pending Legal Review",
        updatedAt: "2026-11-27",
        summary: "Initial draft Refund & Cancellation Policy.",
        updatedBy: "Platform Administrator",
      },
    ],
    sections: [
      {
        id: "trials-renewals",
        heading: "1. Free Trials & Subscription Renewals",
        paragraphs: [
          "Where a free trial is offered, trial duration and feature limits are shown before activation, along with notice before paid conversion where applicable. Monthly or annual renewal amounts and dates are displayed in Billing & Subscription.",
        ],
      },
      {
        id: "cancellation",
        heading: "2. Cancellation",
        paragraphs: [
          "Customers may cancel their subscription through Billing & Subscription (where available) or by contacting support before the next renewal date. Stopping renewal prevents future recurring charges; access generally continues until the end of the current paid billing period, after which stored data is handled under the Privacy Policy retention rules.",
        ],
      },
      {
        id: "refunds-failures",
        heading: "3. Refunds, Payment Failures & Disputes",
        paragraphs: [
          "Subscriptions are not automatically refundable. Refund requests are reviewed on a case-by-case basis for duplicate charges, incorrect billing, verified technical billing errors, or where required by applicable law.",
          "Failed subscription payments may trigger automated retries, notifications, and temporary feature restrictions until resolved. Billing disputes should be submitted to the configured Support Email.",
        ],
      },
    ],
  },
  {
    id: "aup",
    title: "Acceptable Use Policy",
    shortDescription:
      "Prohibited activities, anti-spam rules, tenant data boundaries, and enforcement actions (Draft).",
    version: "1.0.0-draft",
    effectiveDate: "Pending Legal Review",
    lastUpdated: "2026-11-27",
    status: "Draft",
    versionHistory: [
      {
        version: "1.0.0-draft",
        effectiveDate: "Pending Legal Review",
        updatedAt: "2026-11-27",
        summary: "Initial draft Acceptable Use Policy.",
        updatedBy: "Platform Administrator",
      },
    ],
    sections: [
      {
        id: "prohibited",
        heading: "1. Prohibited Conduct",
        paragraphs: [
          "All users (Owners, Staff, and Residents) are prohibited from:",
        ],
        bullets: [
          "Unauthorized access, credential sharing violating plan limits, or bypassing RBAC/tenant isolation",
          "Fraud, unlawful activities, or uploading illegal/harmful content or malware",
          "Abusing WhatsApp/SMS/email messaging systems or sending unsolicited spam",
          "Unauthorized scraping, automated harvesting, or attempting to view other tenants' private data",
          "Harassment of residents, staff, or support personnel",
          "Falsifying or manipulating rent and payment records",
          "Misusing AI tools to extract confidential data or generate deceptive content",
        ],
      },
      {
        id: "enforcement",
        heading: "2. Investigation & Enforcement",
        paragraphs: [
          "Roomvexa may investigate suspected violations and suspend, restrict, or terminate offending accounts in accordance with the Terms & Conditions.",
        ],
      },
    ],
  },
  {
    id: "ai-disclaimer",
    title: "AI Usage Disclaimer",
    shortDescription:
      "Accuracy limitations, verification duties, and boundaries for Owner AI Copilot and Resident AI Assistant (Draft).",
    version: "1.0.0-draft",
    effectiveDate: "Pending Legal Review",
    lastUpdated: "2026-11-27",
    status: "Draft",
    versionHistory: [
      {
        version: "1.0.0-draft",
        effectiveDate: "Pending Legal Review",
        updatedAt: "2026-11-27",
        summary: "Initial draft AI Usage Disclaimer.",
        updatedBy: "Platform Administrator",
      },
    ],
    sections: [
      {
        id: "ai-limits",
        heading: "1. AI Limitations & Verification",
        paragraphs: [
          "AI Copilot and Resident AI Assistant generate automated responses from available context and may make mistakes, omit details, or become outdated.",
        ],
        bullets: [
          "Financial, rent, and payment amounts must always be verified against official ledger records.",
          "AI cannot provide legal advice or make binding legal/management decisions.",
          "AI cannot guarantee a maintenance ticket or complaint has been submitted unless confirmed by the backend system.",
          "AI cannot replace human PG management; emergencies must be reported directly to property management or emergency services.",
          "AI outputs should be reviewed before taking important operational actions.",
          "AI features must not expose confidential data across tenants and remain subject to plan availability and usage quotas.",
        ],
      },
    ],
  },
  {
    id: "security",
    title: "Security & Data Handling Policy",
    shortDescription:
      "Verified application security controls, tenant isolation posture, and pre-launch Security Checklist (Draft).",
    version: "1.0.0-draft",
    effectiveDate: "Pending Legal Review",
    lastUpdated: "2026-11-27",
    status: "Draft",
    versionHistory: [
      {
        version: "1.0.0-draft",
        effectiveDate: "Pending Legal Review",
        updatedAt: "2026-11-27",
        summary: "Initial draft Security & Data Handling Policy.",
        updatedBy: "Platform Administrator",
      },
    ],
    sections: [
      {
        id: "controls",
        heading: "1. Verified & Planned Security Controls",
        paragraphs: [
          "Roomvexa commits to transparent security reporting and only claims controls verified in the current codebase:",
        ],
        bullets: [
          "Authentication & Password Security: Managed via Supabase Auth; raw passwords are never stored in application tables.",
          "Access Control & Database Permissions: Organization membership, invitations, and ownership transfers use Row Level Security (RLS) and SECURITY DEFINER RPCs with immutable audit tables.",
          "Tenant Data Separation: Multi-tenant operational tables (properties, rooms, residents, payments, maintenance) are scheduled for live Supabase deployment with strict organization_id RLS.",
          "Payment Security: Card credentials and CVV values are never stored by Roomvexa; live payment gateway & webhook signature checks are pending integration.",
          "Backups, Rate Limiting & Incident Response: Tracked in the Admin Security Checklist prior to public production launch.",
        ],
      },
    ],
  },
];
