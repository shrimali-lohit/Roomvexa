"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Edit3, Home, Phone, ShieldCheck, User } from "lucide-react";
import { useLegalContext } from "@/context/legal-context";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvCardHeader,
  RvInput,
  RvModal,
} from "@/components/roomvexa/ui";

export default function ResidentProfilePage() {
  const {
    market,
    properties,
    residents,
    residentPrefs,
    updateResidentProfile,
    toggleResidentPref,
    formatMoney,
  } = useRoomvexa();
  const { businessConfig } = useLegalContext();

  const me = residents[2] ?? residents[0];
  const myProp = properties.find((p) => p.id === me.propertyId) ?? properties[0];

  const [editOpen, setEditOpen] = useState(false);
  const [phone, setPhone] = useState(me.phone);
  const [email, setEmail] = useState(me.email);
  const [emName, setEmName] = useState(residentPrefs.emergencyContactName);
  const [emPhone, setEmPhone] = useState(residentPrefs.emergencyContactPhone);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1D4ED8] text-white">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{me.name}</h1>
            <p className="text-xs text-slate-500">
              {myProp.name} • Room {me.roomNumber} ({me.bedLabel})
            </p>
          </div>
        </div>
        <RvButton
          size="sm"
          variant="outline"
          onClick={() => {
            setPhone(me.phone);
            setEmail(me.email);
            setEmName(residentPrefs.emergencyContactName);
            setEmPhone(residentPrefs.emergencyContactPhone);
            setEditOpen(true);
          }}
        >
          <Edit3 className="h-4 w-4" />
          Edit Profile
        </RvButton>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <RvCard>
          <RvCardHeader title="Contact & Emergency Details" />
          <div className="p-4 space-y-2.5 text-xs">
            <p>
              <span className="text-slate-500">Email:</span>{" "}
              <strong className="text-slate-900">{me.email}</strong>
            </p>
            <p>
              <span className="text-slate-500">Phone:</span>{" "}
              <strong className="text-slate-900">
                {market.callingCode} {me.phone}
              </strong>
            </p>
            <p className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-slate-700">
              <Phone className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Emergency: <strong>{residentPrefs.emergencyContactName}</strong> (
              {residentPrefs.emergencyContactPhone})
            </p>
          </div>
        </RvCard>

        <RvCard>
          <RvCardHeader
            title="Stay & Lease Information"
            action={<Home className="h-4 w-4 text-[#1D4ED8]" />}
          />
          <div className="p-4 space-y-2.5 text-xs">
            <p>
              <span className="text-slate-500">Property:</span>{" "}
              <strong className="text-slate-900">{myProp.name}</strong>
            </p>
            <p>
              <span className="text-slate-500">Room / Space:</span>{" "}
              <strong className="text-slate-900">
                Room {me.roomNumber} • {me.bedLabel}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">Move-In → Contract End:</span>{" "}
              <strong className="text-slate-900">
                {me.moveInDate} → {me.contractEnd}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">Security Deposit:</span>{" "}
              <strong className="text-slate-900">
                {formatMoney(me.depositAmount)}
              </strong>
            </p>
          </div>
        </RvCard>
      </div>

      <RvCard>
        <RvCardHeader
          title="Notification Preferences"
          action={<RvBadge tone="blue">MOCK TOGGLES</RvBadge>}
        />
        <div className="divide-y divide-slate-100">
          {[
            {
              key: "rentReminders" as const,
              label: "Rent & Payment Reminders",
              desc: "Due-date reminders and instant receipt confirmations",
            },
            {
              key: "maintenanceUpdates" as const,
              label: "Maintenance Status Updates",
              desc: "Alerts when a technician is assigned or resolves an issue",
            },
            {
              key: "communityNotices" as const,
              label: "Property Notices & Announcements",
              desc: "House rules, cleaning schedules, and utility alerts",
            },
          ].map((pref) => {
            const on = residentPrefs[pref.key];
            return (
              <div
                key={pref.key}
                className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">{pref.label}</p>
                  <p className="text-slate-500">{pref.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleResidentPref(pref.key)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                    on
                      ? "bg-[#1D4ED8] text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {on ? "On" : "Off"}
                </button>
              </div>
            );
          })}
        </div>
      </RvCard>

      <div className="flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
        Scoped strictly to your own resident profile (Mock Prototype).
      </div>

      <RvCard>
        <RvCardHeader title="Legal, Privacy & Data Rights" />
        <div className="p-4 space-y-2.5 text-xs text-slate-600">
          <div className="flex flex-wrap gap-3">
            <Link
              href="/legal/privacy"
              className="font-semibold text-[#1D4ED8] hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/legal/terms"
              className="font-semibold text-[#1D4ED8] hover:underline"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/legal/ai-disclaimer"
              className="font-semibold text-[#1D4ED8] hover:underline"
            >
              AI Usage Disclaimer
            </Link>
          </div>
          <p className="text-[11px] text-slate-500">
            Privacy &amp; data requests:{" "}
            <strong className="text-slate-700">
              {businessConfig.privacyContact}
            </strong>
          </p>
        </div>
      </RvCard>

      <RvModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Contact & Emergency Info"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            updateResidentProfile({
              phone,
              email,
              emergencyContactName: emName,
              emergencyContactPhone: emPhone,
            });
            setEditOpen(false);
          }}
        >
          <RvInput
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
          />
          <RvInput
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone"
            required
          />
          <RvInput
            value={emName}
            onChange={(e) => setEmName(e.target.value)}
            placeholder="Emergency Contact Name"
            required
          />
          <RvInput
            value={emPhone}
            onChange={(e) => setEmPhone(e.target.value)}
            placeholder="Emergency Contact Phone"
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <RvButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </RvButton>
            <RvButton type="submit" size="sm">
              Save Profile
            </RvButton>
          </div>
        </form>
      </RvModal>
    </div>
  );
}
