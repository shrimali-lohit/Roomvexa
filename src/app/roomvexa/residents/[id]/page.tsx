"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronLeft,
  CreditCard,
  FileText,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  User,
} from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import {
  RvBadge,
  RvButton,
  RvDrawer,
  RvInput,
  RvModal,
} from "@/components/roomvexa/ui";
import { cn } from "@/lib/utils";

type DetailTab = "overview" | "contract" | "payments";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "R";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDueDay(moveInDate?: string): string {
  if (!moveInDate) return "Not provided";
  const parsed = new Date(moveInDate);
  if (Number.isNaN(parsed.getTime())) return "Not provided";
  const day = parsed.getDate();
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

export default function RoomvexaResidentDetailPage() {
  const params = useParams<{ id: string }>();
  const residentId = params.id;

  const {
    residents,
    properties,
    payments,
    formatMoney,
    collectMockRent,
    showToast,
  } = useRoomvexa();

  const baseResident = residents.find((r) => r.id === residentId) ?? null;

  const [tab, setTab] = useState<DetailTab>("overview");
  const [editOpen, setEditOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  // Local demo overrides when editing (since no backend resident mutation endpoint exists yet)
  const [editedFields, setEditedFields] = useState<{
    name: string;
    phone: string;
    email: string;
    rentAmount: number;
  } | null>(null);

  const [draftName, setDraftName] = useState("");
  const [draftPhone, setDraftPhone] = useState("");
  const [draftEmail, setDraftEmail] = useState("");
  const [draftRent, setDraftRent] = useState("");

  if (!baseResident) {
    return (
      <div className="mx-auto max-w-md py-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xs space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
            <User className="h-6 w-6" />
          </div>
          <h1 className="text-base font-bold text-slate-900">
            Resident not found
          </h1>
          <p className="text-xs text-slate-500">
            The requested resident record is unavailable in the current workspace.
          </p>
          <Link
            href="/roomvexa/owner/residents"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF]"
          >
            Back to Residents
          </Link>
        </div>
      </div>
    );
  }

  const resident = {
    ...baseResident,
    ...(editedFields ?? {}),
  };

  const propName =
    properties.find((p) => p.id === resident.propertyId)?.name ?? "Property";
  const residentPayments = payments.filter((p) => p.residentId === resident.id);
  const balance = Math.max(0, resident.rentAmount - resident.paidAmount);
  const paymentStatusLabel =
    balance === 0 ? "Paid" : resident.status === "Overdue" ? "Overdue" : "Pending";

  const phoneDigits = resident.phone.replace(/\D/g, "");
  const whatsappUrl = phoneDigits ? `https://wa.me/${phoneDigits}` : null;

  const openEditModal = () => {
    setDraftName(resident.name);
    setDraftPhone(resident.phone);
    setDraftEmail(resident.email);
    setDraftRent(String(resident.rentAmount));
    setMoreOpen(false);
    setEditOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    setEditedFields({
      name: draftName.trim(),
      phone: draftPhone.trim(),
      email: draftEmail.trim(),
      rentAmount: Math.max(0, Number(draftRent) || resident.rentAmount),
    });
    setEditOpen(false);
    showToast("Resident details updated (Demo preview)");
  };

  return (
    <div className="mx-auto max-w-md lg:max-w-2xl space-y-4">
      {/* Header: Back Arrow + Resident Name */}
      <div className="flex items-center gap-2">
        <Link
          href="/roomvexa/owner/residents"
          aria-label="Back to residents"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 truncate">
          {resident.name}
        </h1>
      </div>

      {/* Centered Profile Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white px-4 py-5 shadow-2xs sm:px-6 space-y-5">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#BFDBFE] bg-[#EFF6FF] text-xl font-bold text-[#1D4ED8]">
            {getInitials(resident.name)}
          </div>
          <div>
            <p className="text-base font-bold text-slate-900">
              {resident.name}
            </p>
            <p className="text-xs text-slate-500">
              {propName} &middot; Room {resident.roomNumber} &middot;{" "}
              {resident.bedLabel}
            </p>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold",
              resident.status === "Active"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : resident.status === "Overdue"
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-amber-200 bg-amber-50 text-amber-800"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                resident.status === "Active"
                  ? "bg-emerald-600"
                  : resident.status === "Overdue"
                    ? "bg-rose-600"
                    : "bg-amber-600"
              )}
            />
            {resident.status}
          </span>

          {/* Quick Contact Actions */}
          <div className="flex items-center justify-center gap-3 pt-1">
            {resident.phone ? (
              <a
                href={`tel:${resident.phone}`}
                aria-label="Call resident"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 transition-colors hover:bg-emerald-100"
              >
                <Phone className="h-4.5 w-4.5" />
              </a>
            ) : (
              <button
                type="button"
                disabled
                aria-label="Phone unavailable"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 cursor-not-allowed"
              >
                <Phone className="h-4.5 w-4.5" />
              </button>
            )}

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message on WhatsApp"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 transition-colors hover:bg-emerald-100"
              >
                <MessageCircle className="h-4.5 w-4.5" />
              </a>
            ) : (
              <button
                type="button"
                disabled
                aria-label="WhatsApp unavailable"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 cursor-not-allowed"
              >
                <MessageCircle className="h-4.5 w-4.5" />
              </button>
            )}

            {resident.email ? (
              <a
                href={`mailto:${resident.email}`}
                aria-label="Email resident"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] transition-colors hover:bg-[#EFF6FF]"
              >
                <Mail className="h-4.5 w-4.5" />
              </a>
            ) : (
              <button
                type="button"
                disabled
                aria-label="Email unavailable"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 cursor-not-allowed"
              >
                <Mail className="h-4.5 w-4.5" />
              </button>
            )}
          </div>
        </div>

        {/* 3-Tab Segmented Navigation */}
        <div
          className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100/80 p-1"
          role="tablist"
          aria-label="Resident profile sections"
        >
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "contract", label: "Contract" },
              { id: "payments", label: "Payments" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "min-h-[38px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer",
                tab === item.id
                  ? "bg-[#1D4ED8] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div className="space-y-4">
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/90 bg-white">
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Move-in</span>
                <span className="font-semibold text-slate-900 text-right">
                  {resident.moveInDate || "Not provided"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Rent</span>
                <span className="font-semibold text-slate-900 text-right">
                  {formatMoney(resident.rentAmount)} / month
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Due Day</span>
                <span className="font-semibold text-slate-900 text-right">
                  {formatDueDay(resident.moveInDate)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Deposit</span>
                <span className="font-semibold text-slate-900 text-right">
                  {formatMoney(resident.depositAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Phone</span>
                <span className="font-semibold text-slate-900 text-right">
                  {resident.phone || "Not provided"}
                </span>
              </div>
            </div>

            {/* Bottom Actions: Edit & More */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={openEditModal}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setMoreOpen(true)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 text-sm font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] cursor-pointer"
              >
                More
              </button>
            </div>
          </div>
        )}

        {/* CONTRACT TAB */}
        {tab === "contract" && (
          <div className="space-y-3">
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/90 bg-white">
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Lease Status</span>
                <RvBadge
                  tone={resident.status === "Active" ? "success" : "warning"}
                >
                  {resident.status}
                </RvBadge>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Move-in Date</span>
                <span className="font-semibold text-slate-900">
                  {resident.moveInDate || "Not provided"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Contract End</span>
                <span className="font-semibold text-slate-900">
                  {resident.contractEnd || "Not provided"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Monthly Rent</span>
                <span className="font-semibold text-slate-900">
                  {formatMoney(resident.rentAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Security Deposit</span>
                <span className="font-semibold text-slate-900">
                  {formatMoney(resident.depositAmount)}
                </span>
              </div>
            </div>
            <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500">
              Contract PDF download is unavailable until document storage is
              connected.
            </p>
          </div>
        )}

        {/* PAYMENTS TAB */}
        {tab === "payments" && (
          <div className="space-y-3">
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/90 bg-white">
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Current Status</span>
                <RvBadge
                  tone={
                    paymentStatusLabel === "Paid"
                      ? "success"
                      : paymentStatusLabel === "Overdue"
                        ? "danger"
                        : "warning"
                  }
                >
                  {paymentStatusLabel}
                </RvBadge>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Monthly Rent</span>
                <span className="font-semibold text-slate-900">
                  {formatMoney(resident.rentAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Balance Due</span>
                <span className="font-semibold text-slate-900">
                  {formatMoney(balance)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-slate-500">Due Day</span>
                <span className="font-semibold text-slate-900">
                  {formatDueDay(resident.moveInDate)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700">
                Payment History ({residentPayments.length})
              </p>
              {residentPayments.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-500">
                  No payments recorded yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {residentPayments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">
                          {p.receiptNo} &middot; {p.date}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {p.method}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-slate-900">
                          {formatMoney(p.amount)}
                        </p>
                        <p className="text-[11px] font-medium text-emerald-700">
                          {p.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Edit Resident Modal */}
      <RvModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Resident"
        description="Updates local demo preview state only"
      >
        <form onSubmit={handleSaveEdit} className="space-y-3">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Full Name
            </label>
            <RvInput
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Phone Number
            </label>
            <RvInput
              value={draftPhone}
              onChange={(e) => setDraftPhone(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Email Address
            </label>
            <RvInput
              type="email"
              value={draftEmail}
              onChange={(e) => setDraftEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Monthly Rent
            </label>
            <RvInput
              type="number"
              min={0}
              value={draftRent}
              onChange={(e) => setDraftRent(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <RvButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </RvButton>
            <RvButton
              type="submit"
              size="sm"
              className="bg-[#1D4ED8] hover:bg-[#1E40AF]"
            >
              Save Changes
            </RvButton>
          </div>
        </form>
      </RvModal>

      {/* More Actions Drawer */}
      <RvDrawer
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="Resident Actions"
      >
        <div className="space-y-2.5 text-xs">
          <button
            type="button"
            onClick={openEditModal}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-medium text-slate-800 hover:border-[#BFDBFE] hover:bg-[#EFF6FF] cursor-pointer"
          >
            <Pencil className="h-4 w-4 text-[#1D4ED8]" />
            <span>Edit Resident</span>
          </button>

          {balance > 0 && (
            <button
              type="button"
              onClick={() => {
                collectMockRent(resident.id);
                setMoreOpen(false);
              }}
              className="flex min-h-[44px] w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-medium text-slate-800 hover:border-[#BFDBFE] hover:bg-[#EFF6FF] cursor-pointer"
            >
              <CreditCard className="h-4 w-4 text-[#1D4ED8]" />
              <span>Record Payment ({formatMoney(balance)})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setTab("contract");
              setMoreOpen(false);
            }}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-medium text-slate-800 hover:border-[#BFDBFE] hover:bg-[#EFF6FF] cursor-pointer"
          >
            <FileText className="h-4 w-4 text-[#1D4ED8]" />
            <span>View Contract</span>
          </button>

          <Link
            href="/roomvexa/owner/rooms"
            onClick={() => setMoreOpen(false)}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-medium text-slate-800 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]"
          >
            <User className="h-4 w-4 text-[#1D4ED8]" />
            <span>View Rooms &amp; Beds</span>
          </Link>
        </div>
      </RvDrawer>
    </div>
  );
}
