"use client";

import React, { useState } from "react";
import { Bot, Send } from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import { RvBadge, RvButton, RvCard, RvInput } from "@/components/roomvexa/ui";

const SUGGESTED_QUESTIONS = [
  "When is my rent due?",
  "How much rent is pending?",
  "What is my Wi-Fi password?",
  "What are the property rules?",
  "How do I submit a maintenance request?",
];

export default function ResidentAssistantPage() {
  const { market, properties, residents, formatMoney } = useRoomvexa();
  const me = residents[2] ?? residents[0];
  const myProp = properties.find((p) => p.id === me.propertyId) ?? properties[0];
  const due = Math.max(0, me.rentAmount - me.paidAmount);

  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<
    { id: string; sender: "bot" | "user"; text: string }[]
  >([
    {
      id: "ra-0",
      sender: "bot",
      text: `Hi ${me.name}! I am your Resident Assistant. Ask me about rent due dates, Wi-Fi, maintenance requests, notices, or house rules.`,
    },
  ]);

  const replyFor = (query: string) => {
    const q = query.toLowerCase();
    if (q.includes("due")) {
      return `[MOCK ASSISTANT] Your ${market.terminology.chargeLabel.toLowerCase()} is due on the 5th of every month. Next due date: 5 Dec 2026.`;
    }
    if (q.includes("pending") || q.includes("rent")) {
      return `[MOCK ASSISTANT] Your current balance is ${formatMoney(due)} out of ${formatMoney(me.rentAmount)}.`;
    }
    if (q.includes("wi-fi") || q.includes("wifi")) {
      return `[MOCK ASSISTANT] Wi-Fi Network: Roomvexa_${me.roomNumber} • Passcode: Welcome@2026 (mock demo info).`;
    }
    if (q.includes("rule")) {
      return `[MOCK ASSISTANT] ${myProp.name} Rules: Quiet hours after 11:00 PM, visitor sign-in at reception, and 30-day move-out notice.`;
    }
    if (q.includes("maintenance") || q.includes("request")) {
      return `[MOCK ASSISTANT] Open the Requests tab to log Plumbing, Electrical, Wi-Fi, or Cleaning issues and track progress.`;
    }
    return `[MOCK ASSISTANT] You are staying at ${myProp.name}, Room ${me.roomNumber} (${me.bedLabel}). Let me know if you need help with rent or notices.`;
  };

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: trimmed },
    ]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, sender: "bot", text: replyFor(trimmed) },
      ]);
      setTyping(false);
    }, 350);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Resident AI Assistant
          </h1>
          <p className="text-xs text-slate-500">
            Mock conversational assistant — no external AI API connected
          </p>
        </div>
        <RvBadge tone="blue">MOCK CHATBOT</RvBadge>
      </div>

      <RvCard className="flex flex-col h-[calc(100vh-15rem)] min-h-[420px] max-h-[600px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2.5 ${
                m.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {m.sender === "bot" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm ${
                  m.sender === "user"
                    ? "bg-[#1D4ED8] text-white"
                    : "bg-white border border-slate-200 text-slate-800"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Bot className="h-4 w-4 text-[#1D4ED8] animate-pulse" />
              <span>Assistant is typing...</span>
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 bg-white px-3 py-2.5 flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => send(q)}
              className="shrink-0 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#1E293B] hover:bg-[#EFF6FF] cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          className="border-t border-slate-200 bg-white p-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <RvInput
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
          />
          <RvButton type="submit" disabled={!input.trim() || typing}>
            <Send className="h-4 w-4" />
          </RvButton>
        </form>
      </RvCard>
    </div>
  );
}
