import type { GlobalMarketCode } from "@/types/roomvexa-global";

export type AdminPlanId = "starter" | "growth" | "ai_pro";
export type AdminOrgStatus =
  | "Active"
  | "Trial"
  | "Past Due"
  | "Suspended"
  | "Cancelled";
export type AdminBillingCycle = "Monthly" | "Annual";

export interface AdminOrganization {
  id: string;
  name: string;
  ownerName: string;
  email: string;
  market: GlobalMarketCode;
  propertiesCount: number;
  totalBeds: number;
  occupancyPct: number;
  planId: AdminPlanId;
  status: AdminOrgStatus;
  billingCycle: AdminBillingCycle;
  mrrUsd: number;
  startDate: string;
  renewalDate: string;
  createdDate: string;
  aiRequests: number;
  whatsappMessages: number;
  aiEstimatedCostUsd: number;
  usagePct: number;
}

export interface AdminMarketConfig {
  code: GlobalMarketCode;
  country: string;
  currency: string;
  symbol: string;
  locale: string;
  timezone: string;
  phoneFormat: string;
  postalFormat: string;
  rentFrequencies: string[];
  starterMonthlyPrice: number;
  growthMonthlyPrice: number;
  aiProMonthlyPrice: number;
  enabled: boolean;
}

export interface AdminPlanConfig {
  id: AdminPlanId;
  name: string;
  currency: string;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
  propertyLimit: number;
  bedLimitLabel: string;
  whatsappAllowance: number;
  aiAllowance: number;
  features: string[];
  enabled: boolean;
}

export interface AdminCoupon {
  id: string;
  code: string;
  description: string;
  discountType: "Percentage" | "Fixed";
  discountValue: number;
  applicablePlan: "All" | AdminPlanId;
  market: "All" | GlobalMarketCode;
  usageLimit: number;
  usedCount: number;
  startDate: string;
  expiryDate: string;
  status: "Active" | "Disabled";
}

export interface AdminSupportTicket {
  id: string;
  organizationId: string;
  organizationName: string;
  subject: string;
  category: "Billing" | "Technical" | "Onboarding" | "Account";
  priority: "Low" | "Medium" | "High" | "Urgent";
  status: "Open" | "In Progress" | "Waiting" | "Resolved";
  createdDate: string;
  assignedAgent: string;
  replies: { author: string; message: string; time: string }[];
}

export interface AdminAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entity: string;
  entityId: string;
  summary: string;
}

export const INITIAL_ADMIN_ORGANIZATIONS: AdminOrganization[] = [
  {
    id: "org-101",
    name: "Sri Sai Living Spaces",
    ownerName: "Vikram Reddy",
    email: "vikram@srisailiving.in",
    market: "IN",
    propertiesCount: 6,
    totalBeds: 240,
    occupancyPct: 88,
    planId: "ai_pro",
    status: "Active",
    billingCycle: "Annual",
    mrrUsd: 59,
    startDate: "2026-02-10",
    renewalDate: "2027-02-10",
    createdDate: "2026-02-10",
    aiRequests: 1420,
    whatsappMessages: 3450,
    aiEstimatedCostUsd: 18.4,
    usagePct: 82,
  },
  {
    id: "org-102",
    name: "Camden HMO Holdings",
    ownerName: "Oliver Bennett",
    email: "oliver@camdenhmo.co.uk",
    market: "UK",
    propertiesCount: 4,
    totalBeds: 42,
    occupancyPct: 93,
    planId: "growth",
    status: "Active",
    billingCycle: "Monthly",
    mrrUsd: 59,
    startDate: "2026-04-01",
    renewalDate: "2026-12-01",
    createdDate: "2026-04-01",
    aiRequests: 280,
    whatsappMessages: 740,
    aiEstimatedCostUsd: 4.1,
    usagePct: 68,
  },
  {
    id: "org-103",
    name: "Melbourne Campus Stays",
    ownerName: "Chloe Henderson",
    email: "chloe@campusstays.com.au",
    market: "AU",
    propertiesCount: 8,
    totalBeds: 195,
    occupancyPct: 91,
    planId: "ai_pro",
    status: "Active",
    billingCycle: "Annual",
    mrrUsd: 89,
    startDate: "2026-01-15",
    renewalDate: "2027-01-15",
    createdDate: "2026-01-15",
    aiRequests: 1890,
    whatsappMessages: 4120,
    aiEstimatedCostUsd: 24.6,
    usagePct: 94,
  },
  {
    id: "org-104",
    name: "Al Barsha Staff Suites",
    ownerName: "Tariq Al-Mansoor",
    email: "tariq@barshasuites.ae",
    market: "AE",
    propertiesCount: 5,
    totalBeds: 160,
    occupancyPct: 85,
    planId: "growth",
    status: "Active",
    billingCycle: "Monthly",
    mrrUsd: 49,
    startDate: "2026-05-12",
    renewalDate: "2026-12-12",
    createdDate: "2026-05-12",
    aiRequests: 310,
    whatsappMessages: 890,
    aiEstimatedCostUsd: 4.9,
    usagePct: 76,
  },
  {
    id: "org-105",
    name: "Koramangala Urban Nest",
    ownerName: "Ananya Iyer",
    email: "ananya@urbannest.in",
    market: "IN",
    propertiesCount: 2,
    totalBeds: 64,
    occupancyPct: 79,
    planId: "growth",
    status: "Trial",
    billingCycle: "Monthly",
    mrrUsd: 0,
    startDate: "2026-11-18",
    renewalDate: "2026-12-02",
    createdDate: "2026-11-18",
    aiRequests: 95,
    whatsappMessages: 140,
    aiEstimatedCostUsd: 1.4,
    usagePct: 32,
  },
  {
    id: "org-106",
    name: "Manchester Co-Living Ltd",
    ownerName: "Emily Clarke",
    email: "emily@mancocliving.co.uk",
    market: "UK",
    propertiesCount: 3,
    totalBeds: 28,
    occupancyPct: 82,
    planId: "starter",
    status: "Past Due",
    billingCycle: "Monthly",
    mrrUsd: 24,
    startDate: "2026-06-20",
    renewalDate: "2026-11-20",
    createdDate: "2026-06-20",
    aiRequests: 40,
    whatsappMessages: 90,
    aiEstimatedCostUsd: 0.7,
    usagePct: 45,
  },
  {
    id: "org-107",
    name: "Sydney Harbour Shares",
    ownerName: "Liam Murphy",
    email: "liam@harbourshares.au",
    market: "AU",
    propertiesCount: 2,
    totalBeds: 32,
    occupancyPct: 75,
    planId: "starter",
    status: "Active",
    billingCycle: "Monthly",
    mrrUsd: 19,
    startDate: "2026-08-05",
    renewalDate: "2026-12-05",
    createdDate: "2026-08-05",
    aiRequests: 25,
    whatsappMessages: 80,
    aiEstimatedCostUsd: 0.5,
    usagePct: 40,
  },
  {
    id: "org-108",
    name: "Pune Tech Park Hostels",
    ownerName: "Rohan Deshmukh",
    email: "rohan@punehostels.in",
    market: "IN",
    propertiesCount: 4,
    totalBeds: 150,
    occupancyPct: 90,
    planId: "ai_pro",
    status: "Active",
    billingCycle: "Monthly",
    mrrUsd: 59,
    startDate: "2026-03-08",
    renewalDate: "2026-12-08",
    createdDate: "2026-03-08",
    aiRequests: 1180,
    whatsappMessages: 2900,
    aiEstimatedCostUsd: 15.2,
    usagePct: 78,
  },
  {
    id: "org-109",
    name: "JLT Executive Quarters",
    ownerName: "Fatima Al-Zahra",
    email: "fatima@jltquarters.ae",
    market: "AE",
    propertiesCount: 3,
    totalBeds: 96,
    occupancyPct: 68,
    planId: "growth",
    status: "Suspended",
    billingCycle: "Monthly",
    mrrUsd: 0,
    startDate: "2026-04-14",
    renewalDate: "2026-11-14",
    createdDate: "2026-04-14",
    aiRequests: 12,
    whatsappMessages: 30,
    aiEstimatedCostUsd: 0.2,
    usagePct: 12,
  },
  {
    id: "org-110",
    name: "Bristol Student Rooms",
    ownerName: "George Patel",
    email: "george@bristolrooms.co.uk",
    market: "UK",
    propertiesCount: 1,
    totalBeds: 14,
    occupancyPct: 100,
    planId: "starter",
    status: "Trial",
    billingCycle: "Monthly",
    mrrUsd: 0,
    startDate: "2026-11-22",
    renewalDate: "2026-12-06",
    createdDate: "2026-11-22",
    aiRequests: 35,
    whatsappMessages: 55,
    aiEstimatedCostUsd: 0.6,
    usagePct: 28,
  },
  {
    id: "org-111",
    name: "Hyderabad Pearl PGs",
    ownerName: "Suresh Babu",
    email: "suresh@pearlpgs.in",
    market: "IN",
    propertiesCount: 3,
    totalBeds: 110,
    occupancyPct: 84,
    planId: "growth",
    status: "Active",
    billingCycle: "Annual",
    mrrUsd: 24,
    startDate: "2026-07-01",
    renewalDate: "2027-07-01",
    createdDate: "2026-07-01",
    aiRequests: 240,
    whatsappMessages: 610,
    aiEstimatedCostUsd: 3.4,
    usagePct: 61,
  },
  {
    id: "org-112",
    name: "Brisbane Share Collective",
    ownerName: "Hannah Taylor",
    email: "hannah@brisbaneshare.au",
    market: "AU",
    propertiesCount: 2,
    totalBeds: 24,
    occupancyPct: 50,
    planId: "starter",
    status: "Cancelled",
    billingCycle: "Monthly",
    mrrUsd: 0,
    startDate: "2026-05-01",
    renewalDate: "2026-11-01",
    createdDate: "2026-05-01",
    aiRequests: 0,
    whatsappMessages: 0,
    aiEstimatedCostUsd: 0,
    usagePct: 0,
  },
];

export const INITIAL_ADMIN_MARKETS: AdminMarketConfig[] = [
  {
    code: "IN",
    country: "India",
    currency: "INR",
    symbol: "₹",
    locale: "en-IN",
    timezone: "Asia/Kolkata",
    phoneFormat: "+91 XXXXX XXXXX",
    postalFormat: "6-digit PIN Code",
    rentFrequencies: ["Monthly", "Fixed-Term"],
    starterMonthlyPrice: 999,
    growthMonthlyPrice: 2499,
    aiProMonthlyPrice: 4999,
    enabled: true,
  },
  {
    code: "UK",
    country: "United Kingdom",
    currency: "GBP",
    symbol: "£",
    locale: "en-GB",
    timezone: "Europe/London",
    phoneFormat: "+44 XXXX XXXXXX",
    postalFormat: "UK Alphanumeric Postcode",
    rentFrequencies: ["Monthly", "Weekly", "Fixed-Term"],
    starterMonthlyPrice: 19,
    growthMonthlyPrice: 49,
    aiProMonthlyPrice: 99,
    enabled: true,
  },
  {
    code: "AU",
    country: "Australia",
    currency: "AUD",
    symbol: "A$",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    phoneFormat: "+61 XXX XXX XXX",
    postalFormat: "4-digit Postcode",
    rentFrequencies: ["Weekly", "Fortnightly", "Monthly"],
    starterMonthlyPrice: 29,
    growthMonthlyPrice: 79,
    aiProMonthlyPrice: 149,
    enabled: true,
  },
  {
    code: "AE",
    country: "United Arab Emirates",
    currency: "AED",
    symbol: "AED",
    locale: "en-AE",
    timezone: "Asia/Dubai",
    phoneFormat: "+971 XX XXX XXXX",
    postalFormat: "PO Box / Area",
    rentFrequencies: ["Monthly", "Fixed-Term"],
    starterMonthlyPrice: 69,
    growthMonthlyPrice: 179,
    aiProMonthlyPrice: 349,
    enabled: true,
  },
];

export const INITIAL_ADMIN_PLANS: AdminPlanConfig[] = [
  {
    id: "starter",
    name: "Starter",
    currency: "USD (Ref)",
    monthlyPriceUsd: 19,
    annualPriceUsd: 15,
    propertyLimit: 1,
    bedLimitLabel: "Up to 30 beds",
    whatsappAllowance: 100,
    aiAllowance: 50,
    features: [
      "Basic PG / property management",
      "Residents, rooms & beds",
      "Basic rent tracking & receipts",
      "Basic reporting",
    ],
    enabled: true,
  },
  {
    id: "growth",
    name: "Growth",
    currency: "USD (Ref)",
    monthlyPriceUsd: 49,
    annualPriceUsd: 39,
    propertyLimit: 5,
    bedLimitLabel: "Up to 200 beds",
    whatsappAllowance: 1000,
    aiAllowance: 300,
    features: [
      "Advanced multi-property management",
      "Automated rent reminders",
      "Staff permissions & property scoping",
      "WhatsApp automation allowance",
      "Advanced reports",
    ],
    enabled: true,
  },
  {
    id: "ai_pro",
    name: "AI Pro",
    currency: "USD (Ref)",
    monthlyPriceUsd: 89,
    annualPriceUsd: 71,
    propertyLimit: 20,
    bedLimitLabel: "Unlimited beds",
    whatsappAllowance: 5000,
    aiAllowance: 2000,
    features: [
      "AI Resident Assistant",
      "Owner AI Copilot",
      "AI automation workflows",
      "Higher WhatsApp allowance",
      "Advanced analytics & forecasting",
    ],
    enabled: true,
  },
];

export const INITIAL_ADMIN_COUPONS: AdminCoupon[] = [
  {
    id: "cpn-1",
    code: "WELCOME20",
    description: "20% off first 3 months for new operators",
    discountType: "Percentage",
    discountValue: 20,
    applicablePlan: "All",
    market: "All",
    usageLimit: 100,
    usedCount: 38,
    startDate: "2026-10-01",
    expiryDate: "2027-03-31",
    status: "Active",
  },
  {
    id: "cpn-2",
    code: "AIPRO50",
    description: "$50 off AI Pro annual upgrade",
    discountType: "Fixed",
    discountValue: 50,
    applicablePlan: "ai_pro",
    market: "All",
    usageLimit: 50,
    usedCount: 14,
    startDate: "2026-11-01",
    expiryDate: "2027-01-31",
    status: "Active",
  },
  {
    id: "cpn-3",
    code: "UKLAUNCH25",
    description: "25% UK HMO launch promotion",
    discountType: "Percentage",
    discountValue: 25,
    applicablePlan: "growth",
    market: "UK",
    usageLimit: 40,
    usedCount: 19,
    startDate: "2026-09-01",
    expiryDate: "2026-12-31",
    status: "Active",
  },
  {
    id: "cpn-4",
    code: "INDIAFEST",
    description: "15% festive discount for India PG operators",
    discountType: "Percentage",
    discountValue: 15,
    applicablePlan: "All",
    market: "IN",
    usageLimit: 200,
    usedCount: 84,
    startDate: "2026-10-15",
    expiryDate: "2026-11-30",
    status: "Disabled",
  },
];

export const INITIAL_ADMIN_TICKETS: AdminSupportTicket[] = [
  {
    id: "SUP-901",
    organizationId: "org-106",
    organizationName: "Manchester Co-Living Ltd",
    subject: "Card renewal failed for November invoice",
    category: "Billing",
    priority: "High",
    status: "Open",
    createdDate: "2026-11-26",
    assignedAgent: "Neha Sharma",
    replies: [
      {
        author: "Emily Clarke (Customer)",
        message: "Our corporate card expired yesterday; updating details soon.",
        time: "2h ago",
      },
    ],
  },
  {
    id: "SUP-902",
    organizationId: "org-103",
    organizationName: "Melbourne Campus Stays",
    subject: "Increase AI Pro query quota for December intake",
    category: "Account",
    priority: "Medium",
    status: "In Progress",
    createdDate: "2026-11-25",
    assignedAgent: "Alex Rivera",
    replies: [
      {
        author: "Alex Rivera (Support)",
        message: "Reviewing usage trend and preparing add-on quote.",
        time: "5h ago",
      },
    ],
  },
  {
    id: "SUP-903",
    organizationId: "org-105",
    organizationName: "Koramangala Urban Nest",
    subject: "Need help importing 64 resident profiles",
    category: "Onboarding",
    priority: "Low",
    status: "Waiting",
    createdDate: "2026-11-24",
    assignedAgent: "Neha Sharma",
    replies: [],
  },
  {
    id: "SUP-904",
    organizationId: "org-101",
    organizationName: "Sri Sai Living Spaces",
    subject: "WhatsApp template approval status question",
    category: "Technical",
    priority: "Urgent",
    status: "Resolved",
    createdDate: "2026-11-22",
    assignedAgent: "Samir Patel",
    replies: [
      {
        author: "Samir Patel (Support)",
        message: "Confirmed template status in mock preview center.",
        time: "2d ago",
      },
    ],
  },
];

export const INITIAL_ADMIN_AUDIT: AdminAuditEntry[] = [
  {
    id: "aud-1",
    timestamp: "2026-11-27 10:12",
    actor: "Super Admin (Mock)",
    action: "Organization Created",
    entity: "Organization",
    entityId: "org-110",
    summary: "Bristol Student Rooms registered in UK market (Trial).",
  },
  {
    id: "aud-2",
    timestamp: "2026-11-26 17:45",
    actor: "Super Admin (Mock)",
    action: "Coupon Created",
    entity: "Coupon",
    entityId: "AIPRO50",
    summary: "Created $50 fixed discount coupon for AI Pro.",
  },
  {
    id: "aud-3",
    timestamp: "2026-11-26 14:20",
    actor: "Super Admin (Mock)",
    action: "Organization Suspended",
    entity: "Organization",
    entityId: "org-109",
    summary: "JLT Executive Quarters marked Suspended in mock store.",
  },
  {
    id: "aud-4",
    timestamp: "2026-11-25 11:05",
    actor: "Super Admin (Mock)",
    action: "Subscription Changed",
    entity: "Subscription",
    entityId: "org-101",
    summary: "Sri Sai Living Spaces upgraded to AI Pro (Annual).",
  },
];

export const ADMIN_MONTHLY_TRENDS = [
  { month: "Jun", mrr: 210, newOrgs: 2, aiRequests: 1450, whatsapp: 3800, aiCost: 22 },
  { month: "Jul", mrr: 245, newOrgs: 1, aiRequests: 1920, whatsapp: 4900, aiCost: 29 },
  { month: "Aug", mrr: 278, newOrgs: 2, aiRequests: 2350, whatsapp: 6100, aiCost: 35 },
  { month: "Sep", mrr: 312, newOrgs: 2, aiRequests: 2890, whatsapp: 7800, aiCost: 42 },
  { month: "Oct", mrr: 344, newOrgs: 1, aiRequests: 3290, whatsapp: 9600, aiCost: 48 },
  { month: "Nov", mrr: 382, newOrgs: 2, aiRequests: 3637, whatsapp: 13035, aiCost: 50 },
];
