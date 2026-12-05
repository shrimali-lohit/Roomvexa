export type GlobalMarketCode = "IN" | "UK" | "AU" | "AE";

export type GlobalCurrencyCode = "INR" | "GBP" | "AUD" | "AED";

export type GlobalBillingCycle = "monthly" | "weekly" | "fortnightly" | "fixed_term";

export type GlobalPlanTier = "starter" | "growth" | "ai_pro";

export type GlobalMockRole =
  | "owner"
  | "admin"
  | "staff"
  | "resident"
  | "super_admin";

export interface GlobalMarketTerminology {
  propertySingular: string;
  propertyPlural: string;
  unitSingular: string;
  spaceSingular: string;
  residentSingular: string;
  residentPlural: string;
  contractSingular: string;
  chargeLabel: string;
}

export interface GlobalPlanPricing {
  tier: GlobalPlanTier;
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualMonthlyPrice: number;
  popular?: boolean;
  propertyLimitLabel: string;
  unitLimitLabel: string;
  whatsappQuota: number;
  aiQuota: number;
  features: string[];
}

export interface GlobalMarketProfile {
  code: GlobalMarketCode;
  countryName: string;
  flagLabel: string;
  currencyCode: GlobalCurrencyCode;
  currencySymbol: string;
  currencyPrecision: 0 | 2;
  locale: string;
  timezone: string;
  callingCode: string;
  postalCodeLabel: string;
  businessTypes: string[];
  supportedBillingCycles: GlobalBillingCycle[];
  defaultBillingCycle: GlobalBillingCycle;
  paymentProviders: string[];
  terminology: GlobalMarketTerminology;
  plans: GlobalPlanPricing[];
}

export interface GlobalModuleEntry {
  id: string;
  title: string;
  description: string;
  batchLabel: string;
  status: "Active" | "Planned";
  href?: string;
  roles: GlobalMockRole[];
}
