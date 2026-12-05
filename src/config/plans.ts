import { PlanId } from "@/types/pg";

export type PlanFeatureKey =
  | "whatsapp_automation"
  | "automated_rent_reminders"
  | "advanced_reports"
  | "ai_owner_assistant"
  | "ai_tenant_chatbot"
  | "ai_enquiry_assistant"
  | "ai_complaint_categorization"
  | "advanced_staff_access"
  | "priority_support";

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  priceMonthlyINR: number;
  tagline: string;
  popular?: boolean;
  maxProperties: number;
  maxRoomsPerProperty: number;
  monthlyWhatsAppLimit: number;
  monthlyAiQueryLimit: number;
  features: PlanFeatureKey[];
  bulletPoints: string[];
}

export const SUBSCRIPTION_PLANS: Record<PlanId, SubscriptionPlan> = {
  basic: {
    id: "basic",
    name: "Basic",
    priceMonthlyINR: 499,
    tagline: "For single-PG owners replacing notebooks & Excel",
    maxProperties: 1,
    maxRoomsPerProperty: 15,
    monthlyWhatsAppLimit: 0,
    monthlyAiQueryLimit: 0,
    features: [],
    bulletPoints: [
      "1 Property",
      "Tenant management",
      "Room & bed management",
      "Rent tracking & receipts",
      "Expense management",
      "Complaints & Enquiries",
      "Basic reports & Tenant portal",
      "Manual WhatsApp/call actions",
      "No automated WhatsApp messages",
      "No AI business assistant",
    ],
  },
  smart: {
    id: "smart",
    name: "Smart",
    priceMonthlyINR: 999,
    tagline: "Automate rent reminders & scale up to 3 PGs",
    popular: true,
    maxProperties: 3,
    maxRoomsPerProperty: 40,
    monthlyWhatsAppLimit: 300,
    monthlyAiQueryLimit: 0,
    features: [
      "whatsapp_automation",
      "automated_rent_reminders",
      "advanced_reports",
    ],
    bulletPoints: [
      "Up to 3 Properties",
      "Everything in Basic",
      "WhatsApp automation (300 msgs/month)",
      "Automated rent & due date reminders",
      "Overdue reminders & payment confirmations",
      "Enquiry follow-up & booking confirmations",
      "Complaint status updates",
      "Advanced reports",
    ],
  },
  ai_pro: {
    id: "ai_pro",
    name: "AI Pro",
    priceMonthlyINR: 1999,
    tagline: "AI-powered insights & multi-PG control up to 10 properties",
    maxProperties: 10,
    maxRoomsPerProperty: 100,
    monthlyWhatsAppLimit: 2000,
    monthlyAiQueryLimit: 500,
    features: [
      "whatsapp_automation",
      "automated_rent_reminders",
      "advanced_reports",
      "ai_owner_assistant",
      "ai_tenant_chatbot",
      "ai_enquiry_assistant",
      "ai_complaint_categorization",
      "advanced_staff_access",
      "priority_support",
    ],
    bulletPoints: [
      "Up to 10 Properties",
      "Everything in Smart",
      "2,000 WhatsApp messages/month",
      "AI Owner Assistant & Monthly summary",
      "AI Tenant Chatbot",
      "AI enquiry & complaint categorization",
      "Smart occupancy & late payment insights",
      "Advanced staff access & Priority support",
    ],
  },
};

export const PLAN_LIST: SubscriptionPlan[] = [
  SUBSCRIPTION_PLANS.basic,
  SUBSCRIPTION_PLANS.smart,
  SUBSCRIPTION_PLANS.ai_pro,
];

export function hasPlanFeature(planId: PlanId, feature: PlanFeatureKey): boolean {
  return SUBSCRIPTION_PLANS[planId].features.includes(feature);
}

export function getRequiredPlanForFeature(feature: PlanFeatureKey): PlanId {
  if (SUBSCRIPTION_PLANS.smart.features.includes(feature)) return "smart";
  return "ai_pro";
}

export function canAddAnotherProperty(planId: PlanId, currentPropertyCount: number): boolean {
  return currentPropertyCount < SUBSCRIPTION_PLANS[planId].maxProperties;
}

export function canAddAnotherRoom(planId: PlanId, propertyRoomCount: number): boolean {
  return propertyRoomCount < SUBSCRIPTION_PLANS[planId].maxRoomsPerProperty;
}

export function getNextPlanForProperties(currentPlan: PlanId): PlanId | null {
  if (currentPlan === "basic") return "smart";
  if (currentPlan === "smart") return "ai_pro";
  return null;
}
