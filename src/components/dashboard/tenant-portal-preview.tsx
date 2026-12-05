"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bot,
  Building2,
  CheckCircle2,
  FileText,
  IndianRupee,
  Megaphone,
  MessageSquarePlus,
  ShieldAlert,
} from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import {
  formatDateIN,
  formatINR,
  getTenantBalance,
  getTenantRentStatus,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormField, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

export function TenantPortalPreview() {
  const {
    demoTenantId,
    setDemoTenantId,
    tenants,
    properties,
    rooms,
    beds,
    payments,
    complaints,
    notices,
    submitComplaint,
  } = usePGStore();

  const tenant = tenants.find((t) => t.id === demoTenantId) ?? tenants[0];
  const property = properties.find((p) => p.id === tenant.propertyId);
  const room = rooms.find((r) => r.id === tenant.roomId);
  const bed = beds.find((b) => b.id === tenant.bedId);
  const rentStatus = getTenantRentStatus(tenant);
  const balance = getTenantBalance(tenant);

  const myPayments = payments.filter((p) => p.tenantId === tenant.id);
  const myComplaints = complaints.filter((c) => c.tenantId === tenant.id);
  const myNotices = notices.filter(
    (n) => n.propertyId === "all" || n.propertyId === tenant.propertyId
  );

  const [cmpModalOpen, setCmpModalOpen] = useState(false);
  const [cmpCategory, setCmpCategory] = useState("Wi-Fi");
  const [cmpPriority, setCmpPriority] = useState<"Low" | "Medium" | "High" | "Urgent">("Medium");
  const [cmpDesc, setCmpDesc] = useState("");

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Tenant Portal</h1>
            <Badge variant="info">Tenant View (Demo)</Badge>
          </div>
          <p className="text-xs text-slate-500">
            Strict role-isolated view — tenants only see their own rent, receipts, complaints & notices.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={tenant.id}
            onChange={(e) => setDemoTenantId(e.target.value)}
            className="h-9 text-xs w-52"
          >
            {tenants
              .filter((t) => t.status !== "Checked Out")
              .slice(0, 6)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  Viewing as: {t.fullName}
                </option>
              ))}
          </Select>
          <Link
            href="/assistant"
            className={buttonVariants({ size: "sm", variant: "outline" })}
          >
            <Bot className="h-4 w-4 text-[#1D4ED8]" />
            Tenant AI Help
          </Link>
        </div>
      </div>

      {/* PG & Room Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[#1D4ED8]" />
                  {property?.name}
                </CardTitle>
                <CardDescription className="mt-1">
                  {property?.address}, {property?.city}
                </CardDescription>
              </div>
              <Badge variant="success">
                Room {room?.roomNumber} • {bed?.label}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Monthly Rent</p>
              <p className="mt-0.5 text-base font-bold text-slate-900">
                {formatINR(tenant.monthlyRent)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Due Date</p>
              <p className="mt-0.5 text-base font-bold text-slate-900">
                {tenant.dueDay}th / month
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Security Deposit</p>
              <p className="mt-0.5 text-base font-bold text-slate-900">
                {formatINR(tenant.securityDeposit)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Payment Status</p>
              <div className="mt-1">
                <Badge
                  variant={
                    rentStatus === "Paid"
                      ? "success"
                      : rentStatus === "Overdue"
                      ? "destructive"
                      : "warning"
                  }
                >
                  {rentStatus} {balance > 0 ? `(${formatINR(balance)})` : ""}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              className="w-full justify-start"
              onClick={() => setCmpModalOpen(true)}
            >
              <MessageSquarePlus className="h-4 w-4" />
              Submit a Complaint
            </Button>
            <Link
              href="/assistant"
              className={buttonVariants({
                variant: "outline",
                className: "w-full justify-start",
              })}
            >
              <Bot className="h-4 w-4 text-[#1D4ED8]" />
              Ask Tenant Assistant
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Notices & Payment History */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="h-4 w-4 text-[#1D4ED8]" />
              My Payment History
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {myPayments.length === 0 ? (
              <p className="text-xs text-slate-500">
                No payments recorded for this month yet.
              </p>
            ) : (
              myPayments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {p.monthFor} ({p.method})
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDateIN(p.date)} • {p.receiptNo}
                    </p>
                  </div>
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" /> {formatINR(p.amount)}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-[#1D4ED8]" />
              PG Notices & Rules
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {myNotices.map((n) => (
              <div
                key={n.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                  <span className="text-[11px] text-slate-400">
                    {formatDateIN(n.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{n.message}</p>
              </div>
            ))}
            <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/80 p-3 text-xs text-[#1E293B]">
              <p className="font-semibold flex items-center gap-1.5 text-[#1D4ED8]">
                <FileText className="h-3.5 w-3.5" /> House Rules Summary
              </p>
              <p className="mt-1 text-[#475569]">
                Main gate closes at 11:00 PM • 30-day prior notice required for checkout • No outside guests inside rooms without manager approval.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* My Complaints */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-600" />
            My Complaints ({myComplaints.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {myComplaints.length === 0 ? (
            <p className="text-xs text-slate-500">
              You have no active or past complaints.
            </p>
          ) : (
            myComplaints.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 p-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {c.category} — {c.complaintCode}
                  </p>
                  <p className="text-xs text-slate-600">{c.description}</p>
                </div>
                <Badge
                  variant={
                    c.status === "Resolved"
                      ? "success"
                      : c.status === "In Progress"
                      ? "info"
                      : "warning"
                  }
                >
                  {c.status}
                </Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Modal
        open={cmpModalOpen}
        onClose={() => setCmpModalOpen(false)}
        title="Submit Maintenance Complaint"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!cmpDesc.trim()) return;
            submitComplaint({
              tenantId: tenant.id,
              category: cmpCategory,
              description: cmpDesc.trim(),
              priority: cmpPriority,
            });
            setCmpDesc("");
            setCmpModalOpen(false);
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Category">
              <Select
                value={cmpCategory}
                onChange={(e) => setCmpCategory(e.target.value)}
              >
                <option value="Wi-Fi">Wi-Fi</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
                <option value="Housekeeping">Housekeeping</option>
                <option value="Food">Food</option>
                <option value="Other">Other</option>
              </Select>
            </FormField>
            <FormField label="Priority">
              <Select
                value={cmpPriority}
                onChange={(e) =>
                  setCmpPriority(
                    e.target.value as "Low" | "Medium" | "High" | "Urgent"
                  )
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Describe the issue" required>
            <Textarea
              value={cmpDesc}
              onChange={(e) => setCmpDesc(e.target.value)}
              placeholder="Explain the issue in your room or common area..."
              required
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCmpModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Submit Complaint</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
