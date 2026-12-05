"use client";

import React, { useState } from "react";
import { Plus, Search, Tag, Trash2 } from "lucide-react";
import { useSuperAdmin } from "@/components/roomvexa/admin-mock-context";
import type { AdminCoupon, AdminPlanId } from "@/lib/roomvexa-admin-mock";
import type { GlobalMarketCode } from "@/types/roomvexa-global";
import {
  RvAlert,
  RvBadge,
  RvButton,
  RvCard,
  RvConfirmDialog,
  RvDrawer,
  RvInput,
  RvModal,
  RvSelect,
} from "@/components/roomvexa/ui";

export default function AdminCouponsPage() {
  const { coupons, saveCoupon, toggleCouponStatus, deleteCoupon } =
    useSuperAdmin();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [detailCoupon, setDetailCoupon] = useState<AdminCoupon | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCoupon | null>(null);

  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] =
    useState<AdminCoupon["discountType"]>("Percentage");
  const [discountValue, setDiscountValue] = useState("20");
  const [applicablePlan, setApplicablePlan] = useState<"All" | AdminPlanId>("All");
  const [market, setMarket] = useState<"All" | GlobalMarketCode>("All");
  const [usageLimit, setUsageLimit] = useState("50");
  const [startDate, setStartDate] = useState("2026-11-27");
  const [expiryDate, setExpiryDate] = useState("2027-03-31");
  const [status, setStatus] = useState<AdminCoupon["status"]>("Active");
  const [formError, setFormError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(undefined);
    setCode("");
    setDescription("");
    setDiscountType("Percentage");
    setDiscountValue("20");
    setApplicablePlan("All");
    setMarket("All");
    setUsageLimit("50");
    setStartDate("2026-11-27");
    setExpiryDate("2027-03-31");
    setStatus("Active");
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (c: AdminCoupon) => {
    setEditingId(c.id);
    setCode(c.code);
    setDescription(c.description);
    setDiscountType(c.discountType);
    setDiscountValue(String(c.discountValue));
    setApplicablePlan(c.applicablePlan);
    setMarket(c.market);
    setUsageLimit(String(c.usageLimit));
    setStartDate(c.startDate);
    setExpiryDate(c.expiryDate);
    setStatus(c.status);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const val = Number(discountValue);
    const limit = Number(usageLimit);

    if (!code.trim()) {
      setFormError("Coupon code is required.");
      return;
    }
    if (!Number.isFinite(val) || val <= 0) {
      setFormError("Discount value must be positive.");
      return;
    }
    if (discountType === "Percentage" && val > 100) {
      setFormError("Percentage discount cannot exceed 100%.");
      return;
    }
    if (expiryDate < startDate) {
      setFormError("Expiry date must not be before start date.");
      return;
    }
    if (!Number.isFinite(limit) || limit < 0) {
      setFormError("Usage limit cannot be negative.");
      return;
    }

    saveCoupon({
      id: editingId,
      code: code.trim().toUpperCase(),
      description: description.trim() || "Promotional discount",
      discountType,
      discountValue: val,
      applicablePlan,
      market,
      usageLimit: limit,
      startDate,
      expiryDate,
      status,
    });
    setModalOpen(false);
  };

  const filtered = coupons.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      (!q || c.code.toLowerCase().includes(q)) &&
      (statusFilter === "all" || c.status === statusFilter)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Coupons</h1>
          <p className="text-xs text-slate-500">
            Mock promotional codes &amp; validation (no live billing)
          </p>
        </div>
        <RvButton size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Create Coupon
        </RvButton>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <RvInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search coupon code..."
            className="pl-9"
          />
        </div>
        <RvSelect
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sm:w-44"
        >
          <option value="all">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Disabled">Disabled</option>
        </RvSelect>
      </div>

      {/* Desktop Table */}
      <RvCard className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Code</th>
                <th className="px-4 py-3 font-semibold">Discount</th>
                <th className="px-4 py-3 font-semibold">Plan / Market</th>
                <th className="px-4 py-3 font-semibold">Usage</th>
                <th className="px-4 py-3 font-semibold">Validity</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-bold text-[#1D4ED8]">
                    {c.code}
                  </td>
                  <td className="px-4 py-3">
                    {c.discountType === "Percentage"
                      ? `${c.discountValue}%`
                      : `$${c.discountValue}`}
                  </td>
                  <td className="px-4 py-3">
                    {c.applicablePlan} • {c.market}
                  </td>
                  <td className="px-4 py-3">
                    {c.usedCount} / {c.usageLimit}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {c.startDate} → {c.expiryDate}
                  </td>
                  <td className="px-4 py-3">
                    <RvBadge tone={c.status === "Active" ? "success" : "danger"}>
                      {c.status}
                    </RvBadge>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                    <RvButton
                      size="sm"
                      variant="ghost"
                      onClick={() => setDetailCoupon(c)}
                    >
                      Details
                    </RvButton>
                    <RvButton
                      size="sm"
                      variant="outline"
                      onClick={() => openEdit(c)}
                    >
                      Edit
                    </RvButton>
                    <RvButton
                      size="sm"
                      variant="outline"
                      onClick={() => toggleCouponStatus(c.id)}
                    >
                      {c.status === "Active" ? "Disable" : "Enable"}
                    </RvButton>
                    <RvButton
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleteTarget(c)}
                      aria-label={`Delete ${c.code}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </RvButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RvCard>

      {/* Mobile Cards */}
      <div className="grid gap-3 md:hidden">
        {filtered.map((c) => (
          <RvCard key={c.id} className="p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#1D4ED8] flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5" />
                {c.code}
              </span>
              <RvBadge tone={c.status === "Active" ? "success" : "danger"}>
                {c.status}
              </RvBadge>
            </div>
            <p className="text-slate-600">
              {c.discountType === "Percentage"
                ? `${c.discountValue}% off`
                : `$${c.discountValue} off`}{" "}
              • {c.usedCount}/{c.usageLimit} used
            </p>
            <div className="flex flex-wrap gap-1.5">
              <RvButton size="sm" variant="outline" onClick={() => openEdit(c)}>
                Edit
              </RvButton>
              <RvButton
                size="sm"
                variant="outline"
                onClick={() => toggleCouponStatus(c.id)}
              >
                {c.status === "Active" ? "Disable" : "Enable"}
              </RvButton>
              <RvButton
                size="sm"
                variant="danger"
                onClick={() => setDeleteTarget(c)}
              >
                Delete
              </RvButton>
            </div>
          </RvCard>
        ))}
      </div>

      <RvModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Coupon" : "Create Mock Coupon"}
      >
        <form className="space-y-3 text-xs" onSubmit={handleSubmit}>
          {formError && (
            <RvAlert tone="error" title="Validation Error" description={formError} />
          )}
          <RvInput
            placeholder="Coupon Code (e.g. LAUNCH25)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <RvInput
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <RvSelect
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as AdminCoupon["discountType"])
              }
            >
              <option value="Percentage">Percentage (%)</option>
              <option value="Fixed">Fixed ($)</option>
            </RvSelect>
            <RvInput
              type="number"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              placeholder="Value"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <RvSelect
              value={applicablePlan}
              onChange={(e) =>
                setApplicablePlan(e.target.value as "All" | AdminPlanId)
              }
            >
              <option value="All">All Plans</option>
              <option value="starter">Starter</option>
              <option value="growth">Growth</option>
              <option value="ai_pro">AI Pro</option>
            </RvSelect>
            <RvSelect
              value={market}
              onChange={(e) =>
                setMarket(e.target.value as "All" | GlobalMarketCode)
              }
            >
              <option value="All">All Markets</option>
              <option value="IN">IN</option>
              <option value="UK">UK</option>
              <option value="AU">AU</option>
              <option value="AE">AE</option>
            </RvSelect>
            <RvInput
              type="number"
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value)}
              placeholder="Limit"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <RvInput
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <RvInput
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <RvButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </RvButton>
            <RvButton type="submit" size="sm">
              Save Coupon
            </RvButton>
          </div>
        </form>
      </RvModal>

      <RvDrawer
        open={detailCoupon !== null}
        onClose={() => setDetailCoupon(null)}
        title={`Coupon — ${detailCoupon?.code ?? ""}`}
      >
        {detailCoupon && (
          <div className="space-y-3 text-xs">
            <p className="text-slate-600">{detailCoupon.description}</p>
            <div className="rounded-xl bg-slate-50 p-3 space-y-1">
              <p>Redemptions: <strong>{detailCoupon.usedCount} / {detailCoupon.usageLimit}</strong></p>
              <p>Plan: <strong>{detailCoupon.applicablePlan}</strong></p>
              <p>Market: <strong>{detailCoupon.market}</strong></p>
            </div>
          </div>
        )}
      </RvDrawer>

      <RvConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCoupon(deleteTarget.id);
        }}
        title="Delete Coupon (Mock)?"
        description={`Remove ${deleteTarget?.code ?? ""} from mock coupon list?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
