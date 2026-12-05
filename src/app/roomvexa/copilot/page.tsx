"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  CheckCircle,
  ChevronRight,
  Clock,
  IndianRupee,
  Loader2,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";

// ─── Types ───────────────────────────────────────────────────────────────────

type Sender = "assistant" | "user";

interface ActionButton {
  label: string;
  variant: "primary" | "outline";
  action: "sendReminders" | "viewDetails";
}

interface ChatMessage {
  id: string;
  sender: Sender;
  text: string;
  actions?: ActionButton[];
}

interface OverdueResident {
  name: string;
  room: string;
  amount: number;
  overdueDays: number;
}

// ─── Mock overdue data ────────────────────────────────────────────────────────

const MOCK_OVERDUE: OverdueResident[] = [
  { name: "Rahul Verma", room: "Room 104", amount: 8500, overdueDays: 12 },
  { name: "Anjali Mehta", room: "Room 202", amount: 9000, overdueDays: 8 },
  { name: "Suresh Patel", room: "Room 301", amount: 6500, overdueDays: 5 },
];

// ─── Initial conversation matching screenshot ─────────────────────────────────

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "ai-welcome",
    sender: "assistant",
    text: "How much rent is pending this month?",
  },
  {
    id: "user-query",
    sender: "user",
    text: "₹24,000 rent is pending from 3 residents. Can you send overdue reminders on WhatsApp?",
  },
  {
    id: "ai-response",
    sender: "assistant",
    text: "₹24,000 rent is pending from 3 residents. I have 3 overdue residents. Would you like to send reminders on WhatsApp?",
    actions: [
      { label: "Send Reminders", variant: "primary", action: "sendReminders" },
      { label: "View Details", variant: "outline", action: "viewDetails" },
    ],
  },
];

// ─── Quick prompts ────────────────────────────────────────────────────────────

const QUICK_PROMPTS = [
  { label: "Pending Rent", query: "How much rent is pending this month?" },
  { label: "Occupancy", query: "What is my current occupancy rate?" },
  { label: "Resident Issues", query: "Which maintenance requests are overdue?" },
];

// ─── Mock AI keyword logic ────────────────────────────────────────────────────

function buildReply(
  query: string,
  ctx: {
    residents: { name: string; rentAmount: number; paidAmount: number }[];
    rooms: { beds: { status: string }[] }[];
    tickets: { status: string; code: string; title: string; priority: string }[];
    formatMoney: (n: number) => string;
    currencyCode: string;
  }
): string {
  const q = query.toLowerCase();
  const pendingRes = ctx.residents.filter((r) => r.paidAmount < r.rentAmount);
  const pendingTotal = pendingRes.reduce(
    (s, r) => s + (r.rentAmount - r.paidAmount),
    0
  );
  const vacantCount = ctx.rooms.reduce(
    (s, rm) => s + rm.beds.filter((b) => b.status === "Vacant").length,
    0
  );
  const totalBeds = ctx.rooms.reduce((s, rm) => s + rm.beds.length, 0);
  const occupiedBeds = totalBeds - vacantCount;
  const occupancyPct =
    totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  if (q.includes("pending") || q.includes("rent")) {
    if (pendingRes.length === 0) {
      return `[Demo AI] Great news! No pending rent this month — all ${ctx.residents.length} residents have paid.`;
    }
    return `[Demo AI] ${ctx.formatMoney(pendingTotal)} rent is pending from ${pendingRes.length} resident${pendingRes.length > 1 ? "s" : ""}: ${pendingRes
      .map((r) => r.name)
      .join(", ")}. Would you like me to send payment reminders?`;
  }
  if (q.includes("occupancy") || q.includes("vacant") || q.includes("bed")) {
    return `[Demo AI] Current occupancy is ${occupancyPct}% (${occupiedBeds}/${totalBeds} beds occupied). ${vacantCount} bed${vacantCount !== 1 ? "s" : ""} ${vacantCount !== 1 ? "are" : "is"} vacant and available.`;
  }
  if (q.includes("maintenance") || q.includes("ticket") || q.includes("issue")) {
    const open = ctx.tickets.filter((t) => t.status !== "Resolved");
    if (open.length === 0) {
      return `[Demo AI] All maintenance tickets are resolved. No open issues!`;
    }
    return `[Demo AI] ${open.length} open maintenance ticket${open.length > 1 ? "s" : ""}: ${open
      .map((t) => `${t.title} (${t.priority})`)
      .join("; ")}.`;
  }
  if (q.includes("whatsapp") || q.includes("reminder")) {
    return `[Demo AI] This is a demo environment. WhatsApp reminders would be sent to ${pendingRes.length} overdue resident${pendingRes.length !== 1 ? "s" : ""} in a live environment.`;
  }
  return `[Demo AI] I'm a demo AI assistant. I can answer questions about pending rent, occupancy, maintenance, and residents. Try: "How much rent is pending?" or "What is my occupancy?"`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function RoomvexaCopilotPage() {
  const router = useRouter();
  const { market, rooms, residents, tickets, formatMoney } = useRoomvexa();

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  // Modals
  const [showReminderConfirm, setShowReminderConfirm] = useState(false);
  const [showReminderSuccess, setShowReminderSuccess] = useState(false);
  const [showViewDetails, setShowViewDetails] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll when messages update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        sender: "user",
        text: trimmed,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setTyping(true);

      // Simulate AI thinking delay
      setTimeout(() => {
        const reply = buildReply(trimmed, {
          residents,
          rooms,
          tickets,
          formatMoney,
          currencyCode: market.currencyCode,
        });
        const aiMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          sender: "assistant",
          text: reply,
        };
        setMessages((prev) => [...prev, aiMsg]);
        setTyping(false);
      }, 1200);
    },
    [residents, rooms, tickets, formatMoney, market.currencyCode]
  );

  const handleAction = (action: ActionButton["action"]) => {
    if (action === "sendReminders") {
      setShowReminderConfirm(true);
    } else if (action === "viewDetails") {
      setShowViewDetails(true);
    }
  };

  const confirmSendReminders = () => {
    setShowReminderConfirm(false);
    setShowReminderSuccess(true);
    // Add success message to chat
    const confirmMsg: ChatMessage = {
      id: `confirm-${Date.now()}`,
      sender: "assistant",
      text: `[Demo AI] ✓ Reminders simulated for ${MOCK_OVERDUE.length} residents: ${MOCK_OVERDUE.map((r) => r.name).join(", ")}. In a live environment, WhatsApp messages would be dispatched now.`,
    };
    setMessages((prev) => [...prev, confirmMsg]);
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-9rem-env(safe-area-inset-bottom))] min-h-[340px] sm:h-[calc(100dvh-10rem-env(safe-area-inset-bottom))] lg:h-[calc(100dvh-8rem)] max-w-3xl mx-auto rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 px-3 py-3 border-b border-slate-100 bg-white shrink-0">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 shrink-0 cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div className="flex flex-1 items-center justify-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1D4ED8] text-white shrink-0">
            <Bot className="h-5 w-5" />
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-slate-900 leading-tight">
              AI Copilot AI
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-semibold text-[#1D4ED8]">
              <Sparkles className="h-2.5 w-2.5" />
              AI Copilot
            </span>
          </div>
        </div>

        {/* Spacer to balance back button */}
        <div className="h-9 w-9 shrink-0" />
      </div>

      {/* ── Chat messages ── */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            {/* AI Avatar */}
            {msg.sender === "assistant" && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-white mt-0.5">
                <Bot className="h-3.5 w-3.5" />
              </div>
            )}

            <div className="flex flex-col gap-2 max-w-[78%] sm:max-w-[68%]">
              {/* Bubble */}
              <div
                className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-[#1D4ED8] text-white rounded-tr-sm"
                    : "bg-slate-100 text-slate-800 rounded-tl-sm"
                }`}
              >
                {msg.text}
              </div>

              {/* Action buttons */}
              {msg.actions && msg.actions.length > 0 && (
                <div className="flex flex-wrap gap-2 pl-0.5">
                  {msg.actions.map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => handleAction(btn.action)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        btn.variant === "primary"
                          ? "bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                          : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {typing && (
          <div className="flex gap-2 justify-start">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-white mt-0.5">
              <Bot className="h-3.5 w-3.5" />
            </div>
            <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3">
              <div className="flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#3B82F6]" />
                <span className="text-xs text-slate-500">Thinking…</span>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Quick prompts ── */}
      <div className="px-3 py-2 flex gap-2 overflow-x-auto scrollbar-none shrink-0 border-t border-slate-50">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp.label}
            type="button"
            onClick={() => sendMessage(qp.query)}
            className="shrink-0 flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#1E40AF] transition-colors cursor-pointer whitespace-nowrap"
          >
            {qp.label === "Pending Rent" && <IndianRupee className="h-3 w-3" />}
            {qp.label === "Occupancy" && <Users className="h-3 w-3" />}
            {qp.label === "Resident Issues" && <Clock className="h-3 w-3" />}
            {qp.label}
          </button>
        ))}
      </div>

      {/* ── Chat input ── */}
      <div className="px-3 py-2.5 border-t border-slate-100 bg-white shrink-0">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything..."
            className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#1D4ED8] focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/20 transition-all min-w-0"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          Send Reminders — Confirmation Dialog
      ═══════════════════════════════════════════════════════════════════ */}
      {showReminderConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setShowReminderConfirm(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Badge */}
            <div className="flex justify-center mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
                <Sparkles className="h-3 w-3" />
                Demo Action
              </span>
            </div>

            <h3 className="text-base font-bold text-slate-900 text-center mb-1">
              Send WhatsApp Reminders?
            </h3>
            <p className="text-sm text-slate-500 text-center mb-4 leading-relaxed">
              This is a <strong>demo action</strong> — no actual WhatsApp
              messages will be sent. In a live environment, overdue rent
              reminders would be dispatched to{" "}
              <strong>{MOCK_OVERDUE.length} residents</strong>.
            </p>

            {/* Resident preview */}
            <div className="rounded-xl bg-slate-50 border border-slate-100 divide-y divide-slate-100 mb-4">
              {MOCK_OVERDUE.map((r) => (
                <div
                  key={r.name}
                  className="flex items-center justify-between px-3 py-2"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      {r.name}
                    </p>
                    <p className="text-[11px] text-slate-500">{r.room}</p>
                  </div>
                  <span className="text-xs font-bold text-rose-600">
                    ₹{r.amount.toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowReminderConfirm(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmSendReminders}
                className="flex-1 rounded-xl bg-[#1D4ED8] py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
              >
                Confirm (Demo)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          Send Reminders — Success
      ═══════════════════════════════════════════════════════════════════ */}
      {showReminderSuccess && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setShowReminderSuccess(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center mb-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
                <CheckCircle className="h-7 w-7 text-emerald-500" />
              </div>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Reminders Simulated!
            </h3>
            <p className="text-sm text-slate-500 mb-1">
              Demo: {MOCK_OVERDUE.length} WhatsApp reminders would be sent.
            </p>
            <p className="text-xs text-amber-600 font-medium mb-5">
              No real messages were sent — Demo Preview only.
            </p>
            <button
              type="button"
              onClick={() => setShowReminderSuccess(false)}
              className="w-full rounded-xl bg-[#1D4ED8] py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          View Details — Drawer / Modal
      ═══════════════════════════════════════════════════════════════════ */}
      {showViewDetails && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50"
          onClick={() => setShowViewDetails(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-2xl sm:rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer handle */}
            <div className="flex justify-center pt-3 sm:hidden">
              <div className="h-1 w-10 rounded-full bg-slate-200" />
            </div>

            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Overdue Rent — Details
                </h3>
                <p className="text-xs text-amber-600 font-medium mt-0.5">
                  Demo data · Not live
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowViewDetails(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Summary pill */}
            <div className="px-4 pt-3 pb-2">
              <div className="flex items-center justify-between rounded-xl bg-rose-50 border border-rose-100 px-3 py-2.5">
                <span className="text-xs font-semibold text-rose-700">
                  Total Overdue
                </span>
                <span className="text-sm font-bold text-rose-700">
                  ₹
                  {MOCK_OVERDUE.reduce(
                    (s, r) => s + r.amount,
                    0
                  ).toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Resident rows */}
            <div className="px-4 pb-2 space-y-2">
              {MOCK_OVERDUE.map((r, idx) => (
                <div
                  key={r.name}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {r.name}
                    </p>
                    <p className="text-[11px] text-slate-500">{r.room}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-rose-600">
                      ₹{r.amount.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {r.overdueDays}d overdue
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-4 pb-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowViewDetails(false);
                  setShowReminderConfirm(true);
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
              >
                Send Reminders
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
