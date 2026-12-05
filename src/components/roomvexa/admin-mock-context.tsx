"use client";

import React, { createContext, useContext, useState } from "react";
import {
  INITIAL_ADMIN_AUDIT,
  INITIAL_ADMIN_COUPONS,
  INITIAL_ADMIN_MARKETS,
  INITIAL_ADMIN_ORGANIZATIONS,
  INITIAL_ADMIN_PLANS,
  INITIAL_ADMIN_TICKETS,
  type AdminAuditEntry,
  type AdminCoupon,
  type AdminMarketConfig,
  type AdminOrganization,
  type AdminPlanConfig,
  type AdminPlanId,
  type AdminSupportTicket,
} from "@/lib/roomvexa-admin-mock";
import type { GlobalMarketCode } from "@/types/roomvexa-global";

interface SuperAdminContextValue {
  organizations: AdminOrganization[];
  markets: AdminMarketConfig[];
  plans: AdminPlanConfig[];
  coupons: AdminCoupon[];
  tickets: AdminSupportTicket[];
  auditLogs: AdminAuditEntry[];
  adminToast: string | null;
  clearAdminToast: () => void;
  setOrgStatus: (orgId: string, status: AdminOrganization["status"]) => void;
  changeOrgPlan: (orgId: string, planId: AdminPlanId) => void;
  extendOrgTrial: (orgId: string) => void;
  markOrgPaid: (orgId: string) => void;
  toggleMarketEnabled: (code: GlobalMarketCode) => void;
  updateMarketConfig: (updated: AdminMarketConfig) => void;
  resetMarketsDefault: () => void;
  updatePlanConfig: (updated: AdminPlanConfig) => void;
  togglePlanEnabled: (planId: AdminPlanId) => void;
  saveCoupon: (coupon: Omit<AdminCoupon, "id" | "usedCount"> & { id?: string }) => void;
  toggleCouponStatus: (couponId: string) => void;
  deleteCoupon: (couponId: string) => void;
  updateTicket: (
    ticketId: string,
    updates: {
      status?: AdminSupportTicket["status"];
      assignedAgent?: string;
      reply?: string;
    }
  ) => void;
}

const SuperAdminContext = createContext<SuperAdminContextValue | null>(null);

export function useSuperAdmin() {
  const ctx = useContext(SuperAdminContext);
  if (!ctx) {
    throw new Error("useSuperAdmin must be used inside SuperAdminMockProvider");
  }
  return ctx;
}

export function SuperAdminMockProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [organizations, setOrganizations] = useState<AdminOrganization[]>(
    INITIAL_ADMIN_ORGANIZATIONS
  );
  const [markets, setMarkets] = useState<AdminMarketConfig[]>(
    INITIAL_ADMIN_MARKETS
  );
  const [plans, setPlans] = useState<AdminPlanConfig[]>(INITIAL_ADMIN_PLANS);
  const [coupons, setCoupons] = useState<AdminCoupon[]>(INITIAL_ADMIN_COUPONS);
  const [tickets, setTickets] = useState<AdminSupportTicket[]>(
    INITIAL_ADMIN_TICKETS
  );
  const [auditLogs, setAuditLogs] = useState<AdminAuditEntry[]>(
    INITIAL_ADMIN_AUDIT
  );
  const [adminToast, setAdminToast] = useState<string | null>(null);

  const notify = (msg: string) => setAdminToast(msg);
  const clearAdminToast = () => setAdminToast(null);

  const appendAudit = (
    action: string,
    entity: string,
    entityId: string,
    summary: string
  ) => {
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        timestamp: "2026-11-27 Just now",
        actor: "Super Admin (Mock)",
        action,
        entity,
        entityId,
        summary,
      },
      ...prev,
    ]);
  };

  const setOrgStatus = (
    orgId: string,
    status: AdminOrganization["status"]
  ) => {
    const target = organizations.find((o) => o.id === orgId);
    if (!target) return;
    const planPrice =
      plans.find((p) => p.id === target.planId)?.monthlyPriceUsd ?? 0;
    const nextMrr =
      status === "Active" || status === "Past Due" ? planPrice : 0;

    setOrganizations((prev) =>
      prev.map((o) => (o.id === orgId ? { ...o, status, mrrUsd: nextMrr } : o))
    );
    appendAudit(
      `Organization ${status}`,
      "Organization",
      orgId,
      `${target.name} status updated to ${status}.`
    );
    notify(`${target.name} marked ${status} (Mock)`);
  };

  const changeOrgPlan = (orgId: string, planId: AdminPlanId) => {
    const target = organizations.find((o) => o.id === orgId);
    if (!target) return;
    const planObj = plans.find((p) => p.id === planId);
    const nextMrr =
      target.status === "Active" || target.status === "Past Due"
        ? planObj?.monthlyPriceUsd ?? target.mrrUsd
        : 0;
    setOrganizations((prev) =>
      prev.map((o) => (o.id === orgId ? { ...o, planId, mrrUsd: nextMrr } : o))
    );
    appendAudit(
      "Subscription Changed",
      "Subscription",
      orgId,
      `${target.name} changed plan to ${planObj?.name ?? planId}.`
    );
    notify(`Updated ${target.name} plan to ${planObj?.name ?? planId} (Mock)`);
  };

  const extendOrgTrial = (orgId: string) => {
    const target = organizations.find((o) => o.id === orgId);
    if (!target) return;
    setOrganizations((prev) =>
      prev.map((o) =>
        o.id === orgId ? { ...o, status: "Trial", renewalDate: "2026-12-20" } : o
      )
    );
    appendAudit(
      "Trial Extended",
      "Subscription",
      orgId,
      `Extended trial for ${target.name} to 2026-12-20.`
    );
    notify(`Extended trial for ${target.name} (Mock)`);
  };

  const markOrgPaid = (orgId: string) => {
    const target = organizations.find((o) => o.id === orgId);
    if (!target) return;
    const planPrice =
      plans.find((p) => p.id === target.planId)?.monthlyPriceUsd ?? 49;
    setOrganizations((prev) =>
      prev.map((o) =>
        o.id === orgId ? { ...o, status: "Active", mrrUsd: planPrice } : o
      )
    );
    appendAudit(
      "Payment Recorded",
      "Subscription",
      orgId,
      `Marked mock invoice paid for ${target.name}.`
    );
    notify(`Marked ${target.name} payment as Paid (Mock)`);
  };

  const toggleMarketEnabled = (code: GlobalMarketCode) => {
    const target = markets.find((m) => m.code === code);
    if (!target) return;
    const nextEnabled = !target.enabled;
    setMarkets((prev) =>
      prev.map((m) => (m.code === code ? { ...m, enabled: nextEnabled } : m))
    );
    appendAudit(
      nextEnabled ? "Market Enabled" : "Market Disabled",
      "Market",
      code,
      `${target.country} (${code}) ${nextEnabled ? "enabled" : "disabled"}.`
    );
    notify(`${target.country} ${nextEnabled ? "enabled" : "disabled"} (Mock)`);
  };

  const updateMarketConfig = (updated: AdminMarketConfig) => {
    setMarkets((prev) =>
      prev.map((m) => (m.code === updated.code ? updated : m))
    );
    appendAudit(
      "Market Updated",
      "Market",
      updated.code,
      `Updated mock configuration for ${updated.country}.`
    );
    notify(`Saved ${updated.country} market configuration (Mock)`);
  };

  const resetMarketsDefault = () => {
    setMarkets(INITIAL_ADMIN_MARKETS);
    appendAudit(
      "Markets Reset",
      "Market",
      "ALL",
      "Reset all market configurations to mock defaults."
    );
    notify("Markets reset to mock defaults");
  };

  const updatePlanConfig = (updated: AdminPlanConfig) => {
    setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    appendAudit(
      "Plan Updated",
      "Plan",
      updated.id,
      `Updated mock pricing/limits for ${updated.name}.`
    );
    notify(`Saved ${updated.name} plan configuration (Mock)`);
  };

  const togglePlanEnabled = (planId: AdminPlanId) => {
    const target = plans.find((p) => p.id === planId);
    if (!target) return;
    setPlans((prev) =>
      prev.map((p) => (p.id === planId ? { ...p, enabled: !p.enabled } : p))
    );
    appendAudit(
      "Plan Status Updated",
      "Plan",
      planId,
      `${target.name} marked ${!target.enabled ? "Enabled" : "Disabled"}.`
    );
    notify(`${target.name} ${!target.enabled ? "enabled" : "disabled"} (Mock)`);
  };

  const saveCoupon: SuperAdminContextValue["saveCoupon"] = (input) => {
    if (input.id) {
      setCoupons((prev) =>
        prev.map((c) => (c.id === input.id ? { ...c, ...input } : c))
      );
      appendAudit(
        "Coupon Updated",
        "Coupon",
        input.code,
        `Updated mock coupon ${input.code}.`
      );
      notify(`Updated coupon ${input.code} (Mock)`);
    } else {
      const next: AdminCoupon = {
        ...input,
        id: `cpn-${Date.now()}`,
        usedCount: 0,
      };
      setCoupons((prev) => [next, ...prev]);
      appendAudit(
        "Coupon Created",
        "Coupon",
        input.code,
        `Created mock coupon ${input.code}.`
      );
      notify(`Created coupon ${input.code} (Mock)`);
    }
  };

  const toggleCouponStatus = (couponId: string) => {
    const target = coupons.find((c) => c.id === couponId);
    if (!target) return;
    const nextStatus = target.status === "Active" ? "Disabled" : "Active";
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, status: nextStatus } : c))
    );
    appendAudit(
      "Coupon Status Changed",
      "Coupon",
      target.code,
      `Coupon ${target.code} marked ${nextStatus}.`
    );
    notify(`Coupon ${target.code} ${nextStatus} (Mock)`);
  };

  const deleteCoupon = (couponId: string) => {
    const target = coupons.find((c) => c.id === couponId);
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
    if (target) {
      appendAudit(
        "Coupon Deleted",
        "Coupon",
        target.code,
        `Deleted mock coupon ${target.code}.`
      );
      notify(`Deleted coupon ${target.code} (Mock)`);
    }
  };

  const updateTicket: SuperAdminContextValue["updateTicket"] = (
    ticketId,
    updates
  ) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: updates.status ?? t.status,
          assignedAgent: updates.assignedAgent ?? t.assignedAgent,
          replies: updates.reply
            ? [
                ...t.replies,
                {
                  author: "Super Admin (Mock)",
                  message: updates.reply,
                  time: "Just now",
                },
              ]
            : t.replies,
        };
      })
    );
    appendAudit(
      "Support Ticket Updated",
      "SupportTicket",
      ticketId,
      `Updated ticket ${ticketId}${updates.status ? ` → ${updates.status}` : ""}.`
    );
    notify(`Updated ${ticketId} (Mock)`);
  };

  return (
    <SuperAdminContext.Provider
      value={{
        organizations,
        markets,
        plans,
        coupons,
        tickets,
        auditLogs,
        adminToast,
        clearAdminToast,
        setOrgStatus,
        changeOrgPlan,
        extendOrgTrial,
        markOrgPaid,
        toggleMarketEnabled,
        updateMarketConfig,
        resetMarketsDefault,
        updatePlanConfig,
        togglePlanEnabled,
        saveCoupon,
        toggleCouponStatus,
        deleteCoupon,
        updateTicket,
      }}
    >
      {children}
    </SuperAdminContext.Provider>
  );
}
