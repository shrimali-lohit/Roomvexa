"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  FileText,
  History,
  MessageCircle,
  MessageSquare,
  Send,
  Sparkles,
  Users,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import { RvBadge } from "@/components/roomvexa/ui";

// ─── Types ───────────────────────────────────────────────────────────────────

type ActiveModal =
  | null
  | "sendMessage"
  | "templates"
  | "deliveryHistory";

interface MessageTemplate {
  id: string;
  name: string;
  body: string;
  category: string;
}

// ─── Mock template data ───────────────────────────────────────────────────────

const TEMPLATES: MessageTemplate[] = [
  {
    id: "t1",
    name: "Rent Reminder",
    category: "Payment",
    body: "Hi {{name}}, your rent of ₹{{amount}} is due on {{date}}. Please make the payment on time to avoid late fees. Thank you! — Roomvexa",
  },
  {
    id: "t2",
    name: "Payment Confirmation",
    category: "Payment",
    body: "Hi {{name}}, we have received your rent payment of ₹{{amount}} for {{month}}. Thank you! Receipt: {{receipt_no}} — Roomvexa",
  },
  {
    id: "t3",
    name: "Due Payment Reminder",
    category: "Payment",
    body: "Hi {{name}}, your rent of ₹{{amount}} was due on {{date}} and is now overdue. Please pay immediately to avoid penalties. — Roomvexa",
  },
  {
    id: "t4",
    name: "Welcome Message",
    category: "Onboarding",
    body: "Welcome to {{property_name}}, {{name}}! We are glad to have you. Your room is {{room}} and your move-in date is {{date}}. Contact us anytime. — Roomvexa",
  },
  {
    id: "t5",
    name: "Maintenance Update",
    category: "Operations",
    body: "Hi {{name}}, your maintenance request #{{ticket_id}} ({{issue}}) has been updated to: {{status}}. — Roomvexa",
  },
];

// ─── Menu rows ────────────────────────────────────────────────────────────────

const MENU_ITEMS = [
  {
    id: "sendMessage",
    icon: MessageCircle,
    label: "Send Message",
    description: "Compose and preview a message",
    iconBg: "bg-[#EFF6FF]",
    iconColor: "text-[#1D4ED8]",
  },
  {
    id: "templates",
    icon: FileText,
    label: "Message Templates",
    description: "View and preview WhatsApp templates",
    iconBg: "bg-[#EFF6FF]",
    iconColor: "text-[#1D4ED8]",
  },
  {
    id: "automation",
    icon: Zap,
    label: "Automation Rules",
    description: "Manage automated message triggers",
    iconBg: "bg-[#EFF6FF]",
    iconColor: "text-[#1D4ED8]",
  },
  {
    id: "deliveryHistory",
    icon: History,
    label: "Delivery History",
    description: "View message delivery status",
    iconBg: "bg-[#EFF6FF]",
    iconColor: "text-[#1D4ED8]",
  },
];

// ─── Send Message Modal ───────────────────────────────────────────────────────

function SendMessageModal({
  residents,
  onClose,
  showToast,
}: {
  residents: { id: string; name: string; phone: string; roomNumber: string }[];
  onClose: () => void;
  showToast: (msg: string) => void;
}) {
  const [selectedId, setSelectedId] = useState("");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(false);
  const [sent, setSent] = useState(false);

  const selectedResident = residents.find((r) => r.id === selectedId);

  const handleSend = () => {
    setSent(true);
    setTimeout(() => {
      onClose();
      showToast("Demo: Message preview sent successfully");
    }, 1500);
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 py-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
          <CheckCircle2 className="h-7 w-7 text-emerald-500" />
        </div>
        <p className="text-sm font-bold text-slate-900">Message Sent! (Demo)</p>
        <p className="text-xs text-slate-500 text-center">
          No real WhatsApp message was sent. This is a demo preview only.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
        <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" />
        <p className="text-xs font-medium text-amber-700">
          Demo Mode — no real messages will be sent
        </p>
      </div>

      {/* Resident select */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-700">
          Select Resident
        </label>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
        >
          <option value="">Choose a resident…</option>
          {residents.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} — Room {r.roomNumber}
            </option>
          ))}
        </select>
      </div>

      {/* Message box */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-700">Message</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message here…"
          rows={4}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20 resize-none"
        />
        <p className="text-right text-[11px] text-slate-400">
          {message.length}/1000
        </p>
      </div>

      {/* Preview */}
      {preview && selectedResident && message && (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            Message Preview
          </p>
          <div className="rounded-xl bg-[#dcf8c6] p-3 text-xs text-slate-800 max-w-[85%] ml-auto">
            {message}
          </div>
          <p className="text-[11px] text-slate-400 text-right">
            To: {selectedResident.name} · {selectedResident.phone}
          </p>
        </div>
      )}

      <div className="flex gap-2 pt-1">
        {!preview ? (
          <button
            type="button"
            disabled={!selectedId || !message.trim()}
            onClick={() => setPreview(true)}
            className="flex-1 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] py-2.5 text-sm font-semibold text-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer hover:bg-[#EFF6FF] transition-colors"
          >
            Preview
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setPreview(false)}
            className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 cursor-pointer hover:bg-slate-50 transition-colors"
          >
            Edit
          </button>
        )}
        <button
          type="button"
          disabled={!selectedId || !message.trim() || !preview}
          onClick={handleSend}
          className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] py-2.5 text-sm font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer hover:bg-[#1E40AF] transition-colors"
        >
          <Send className="h-4 w-4" />
          Send (Demo)
        </button>
      </div>
    </div>
  );
}

// ─── Templates Modal ──────────────────────────────────────────────────────────

function TemplatesModal() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
        <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" />
        <p className="text-xs font-medium text-amber-700">
          Demo templates — not connected to WhatsApp Business API
        </p>
      </div>

      <div className="space-y-2">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedId(selectedId === t.id ? null : t.id)}
            className="w-full text-left rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 hover:border-[#BFDBFE] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {t.category}
                </p>
              </div>
              <ChevronRight
                className={`h-4 w-4 text-slate-400 transition-transform ${selectedId === t.id ? "rotate-90" : ""}`}
              />
            </div>
            {selectedId === t.id && (
              <div className="mt-3 rounded-lg bg-[#dcf8c6] p-3 text-xs text-slate-800 leading-relaxed">
                {t.body}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Delivery History Modal ───────────────────────────────────────────────────

function DeliveryHistoryModal({
  logs,
}: {
  logs: { id: string; recipient: string; template: string; status: string; time: string }[];
}) {
  const statusStyle = (s: string) => {
    if (s === "Read") return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (s === "Delivered") return "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]";
    return "bg-amber-50 text-amber-700 border-amber-200";
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">Recent delivery history</p>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
          <Sparkles className="h-2.5 w-2.5" />
          Demo Data
        </span>
      </div>

      <div className="space-y-2">
        {logs.map((log) => (
          <div
            key={log.id}
            className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-3"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF]">
              <MessageSquare className="h-3.5 w-3.5 text-[#1D4ED8]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {log.recipient}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {log.template} · {log.time}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusStyle(log.status)}`}
            >
              {log.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function RoomvexaWhatsAppPage() {
  const router = useRouter();
  const { residents, whatsappLogs } = useRoomvexa();

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fireToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleMenuClick = (id: string) => {
    if (id === "automation") {
      router.push("/roomvexa/owner/whatsapp/automation");
    } else {
      setActiveModal(id as ActiveModal);
    }
  };

  const closeModal = () => setActiveModal(null);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 -mx-3 sm:-mx-6 px-3 sm:px-6 pt-1 pb-3 border-b border-slate-100">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 shrink-0 cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base font-bold text-slate-900 leading-tight">
            WhatsApp Center
          </h1>
          <p className="text-xs text-slate-500 truncate">
            Automate and manage resident communication
          </p>
        </div>
      </div>

      {/* ── Status card ── */}
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100">
          <Wifi className="h-5 w-5 text-slate-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-700">Demo Mode</p>
          <p className="text-xs text-slate-500">
            Messaging service status · Not connected
          </p>
        </div>
        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Demo
        </span>
      </div>

      {/* ── Stats row ── */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs">
          <div className="flex items-center gap-2 mb-1">
            <MessageSquare className="h-4 w-4 text-[#3B82F6] shrink-0" />
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
              Messages Sent
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">1,248</p>
          <div className="flex items-center gap-1 mt-1">
            <RvBadge tone="warning" className="text-[10px] px-1.5 py-0.5">
              Demo Data
            </RvBadge>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 className="h-4 w-4 text-[#3B82F6] shrink-0" />
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
              Delivery Rate
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">96.8%</p>
          <div className="flex items-center gap-1 mt-1">
            <RvBadge tone="warning" className="text-[10px] px-1.5 py-0.5">
              Demo Data
            </RvBadge>
          </div>
        </div>
      </div>

      {/* ── Menu ── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {MENU_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleMenuClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer ${idx < MENU_ITEMS.length - 1 ? "border-b border-slate-100" : ""}`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
              >
                <Icon className={`h-4.5 w-4.5 ${item.iconColor}`} style={{ width: 18, height: 18 }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900">
                  {item.label}
                </p>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {item.description}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
            </button>
          );
        })}
      </div>

      {/* ── Active connections note ── */}
      <div className="flex items-start gap-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-3">
        <Users className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
        <p className="text-xs text-[#1D4ED8] leading-relaxed">
          <strong>Demo Mode:</strong> WhatsApp Business API is not connected.
          All statistics, templates, automation rules, and delivery logs shown
          are sample data for preview only.
        </p>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          Send Message Modal
      ══════════════════════════════════════════════════════════════════ */}
      {activeModal === "sendMessage" && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4"
          onClick={closeModal}
        >
          <div
            className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white shadow-xl pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Send Message
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Compose and preview a WhatsApp message
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <SendMessageModal
                residents={residents}
                onClose={closeModal}
                showToast={fireToast}
              />
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          Templates Modal
      ══════════════════════════════════════════════════════════════════ */}
      {activeModal === "templates" && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4"
          onClick={closeModal}
        >
          <div
            className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white shadow-xl pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Message Templates
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tap a template to preview its content
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <TemplatesModal />
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          Delivery History Modal
      ══════════════════════════════════════════════════════════════════ */}
      {activeModal === "deliveryHistory" && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4"
          onClick={closeModal}
        >
          <div
            className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white shadow-xl pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Delivery History
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Recent message delivery logs
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <DeliveryHistoryModal logs={whatsappLogs} />
            </div>
          </div>
        </div>
      )}

      {/* ── Local toast ── */}
      {toastMsg && (
        <div className="fixed bottom-24 right-4 lg:bottom-6 lg:right-6 z-50 flex items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
