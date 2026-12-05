"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Bot,
  HelpCircle,
  Lock,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { hasPlanFeature } from "@/config/plans";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { cn, formatINR, getTenantBalance, getTenantRentStatus } from "@/lib/utils";
import { ChatMessage, ChatbotMode } from "@/types/pg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const SUGGESTED_PROMPTS: Record<ChatbotMode, string[]> = {
  help_bot: [
    "How to add tenants?",
    "How to record rent?",
    "How to add a property?",
    "How to manage vacant beds?",
  ],
  tenant_assistant: [
    "What is my rent?",
    "When is my rent due?",
    "Is my payment recorded?",
    "What is my complaint status?",
    "What are the PG rules?",
  ],
  ai_business: [
    "How much rent is pending?",
    "Which tenants are overdue?",
    "Which property has the highest occupancy?",
    "What are my expenses this month?",
    "Summarize my PG business performance.",
  ],
};

let msgSeq = 0;
function nextMsgId(prefix: string) {
  msgSeq += 1;
  return `${prefix}-${msgSeq}`;
}

export default function AssistantPage() {
  const {
    role,
    demoStaffId,
    staff,
    planId,
    demoTenantId,
    properties,
    beds,
    tenants,
    complaints,
    payments,
    metrics,
    checkFeature,
    incrementAiQueryUsage,
  } = usePGStore();

  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });
  const scopedProperties = staffScope.scopedProperties;
  const scopedBeds = staffScope.filterByAssignedProperty(
    beds,
    (b) => b.propertyId
  );
  const scopedTenants = staffScope.filterByAssignedProperty(
    tenants,
    (t) => t.propertyId
  );
  const scopedComplaints = staffScope.filterByAssignedProperty(
    complaints,
    (c) => c.propertyId
  );
  const scopedPayments = staffScope.filterByAssignedProperty(
    payments,
    (p) => p.propertyId
  );

  const [mode, setMode] = useState<ChatbotMode>(
    role === "tenant" ? "tenant_assistant" : "help_bot"
  );
  const effectiveMode: ChatbotMode =
    role !== "owner" && mode === "ai_business" ? "help_bot" : mode;
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome-1",
      role: "assistant",
      mode: "help_bot",
      timestamp: "Now",
      isDemo: true,
      content:
        "Namaste! I am the PG Manager Help Bot (Phase 1 Demo). Ask me how to add tenants, record rent, add properties, or manage vacant beds.",
    },
    {
      id: "msg-welcome-2",
      role: "assistant",
      mode: "tenant_assistant",
      timestamp: "Now",
      isDemo: true,
      content:
        "Hi! I am your Tenant Assistant (Phase 1 Demo). Ask me about your rent amount, due date, payment status, complaints, or PG rules.",
    },
    {
      id: "msg-welcome-3",
      role: "assistant",
      mode: "ai_business",
      timestamp: "Now",
      isDemo: true,
      content:
        "Welcome to AI Business Assistant (Phase 1 Demo Preview). Ask about pending rent, overdue tenants, occupancy, or monthly surplus.",
    },
  ]);

  const activeTenant = staffScope.isStaff
    ? scopedTenants.find((t) => t.id === demoTenantId) ??
      scopedTenants[0] ??
      null
    : tenants.find((t) => t.id === demoTenantId) ?? tenants[0] ?? null;
  const aiBusinessUnlocked = hasPlanFeature(planId, "ai_owner_assistant");

  const generateDemoResponse = (query: string, targetMode: ChatbotMode): string => {
    const q = query.toLowerCase();

    if (targetMode === "help_bot") {
      if (q.includes("tenant")) {
        return "[DEMO RESPONSE] To add a tenant: Click 'Add Tenant' in the Owner Dashboard Quick Actions, enter their name, mobile, emergency contact, select a vacant bed, and save. The bed automatically updates to Occupied.";
      }
      if (q.includes("rent") || q.includes("record")) {
        return "[DEMO RESPONSE] To record rent: Click 'Collect Rent' on the dashboard or next to any pending tenant, choose Cash / UPI / Bank Transfer, enter the amount (full or partial), and save to generate a receipt.";
      }
      if (q.includes("property")) {
        return "[DEMO RESPONSE] To add a property: Click 'Add Property' in Quick Actions. Note that your current plan controls the maximum properties allowed (Basic: 1, Smart: 3, AI Pro: 10).";
      }
      return "[DEMO RESPONSE] You can manage vacant beds from the Properties & Rooms module (full room/bed editor coming in Phase 2) or assign them directly via 'Add Tenant'.";
    }

    if (targetMode === "tenant_assistant") {
      if (!activeTenant) {
        return "[DEMO RESPONSE] No tenant context is available for your current Staff property assignment.";
      }
      const balance = getTenantBalance(activeTenant);
      const status = getTenantRentStatus(activeTenant);
      const myCmp = scopedComplaints.filter(
        (c) => c.tenantId === activeTenant.id
      );
      const myPays = scopedPayments.filter(
        (p) => p.tenantId === activeTenant.id
      );

      if (q.includes("due")) {
        return `[DEMO RESPONSE for ${activeTenant.fullName}] Your monthly rent is due on the ${activeTenant.dueDay}th of every month. Current status: ${status}.`;
      }
      if (q.includes("payment") || q.includes("recorded")) {
        return `[DEMO RESPONSE for ${activeTenant.fullName}] Paid this month: ${formatINR(
          activeTenant.rentPaidThisMonth
        )}. Balance remaining: ${formatINR(balance)}. Total receipts on file: ${myPays.length}.`;
      }
      if (q.includes("complaint")) {
        return myCmp.length > 0
          ? `[DEMO RESPONSE] You have ${myCmp.length} complaint(s). Latest: ${myCmp[0].complaintCode} (${myCmp[0].category}) — Status: ${myCmp[0].status}.`
          : "[DEMO RESPONSE] You have no open complaints right now.";
      }
      if (q.includes("rule")) {
        return "[DEMO RESPONSE] PG Rules: Main gate closes at 11:00 PM, 30-day prior notice required for checkout, and outside guests need caretaker approval.";
      }
      return `[DEMO RESPONSE for ${activeTenant.fullName}] Your monthly rent is ${formatINR(
        activeTenant.monthlyRent
      )}, due on the ${activeTenant.dueDay}th. Current balance: ${formatINR(balance)}.`;
    }

    if (role !== "owner") {
      return "[DEMO RESPONSE] AI Business analytics are restricted to the PG Owner.";
    }

    // AI Business Assistant (Demo-only simulated insights, Owner only)
    const overdueList = scopedTenants
      .filter((t) => getTenantRentStatus(t) === "Overdue")
      .map((t) => `${t.fullName} (${formatINR(getTenantBalance(t))})`);

    const propOccupancies = scopedProperties.map((p) => {
      const pBeds = scopedBeds.filter((b) => b.propertyId === p.id);
      const occ = pBeds.filter((b) => b.status === "Occupied").length;
      const pct = pBeds.length ? Math.round((occ / pBeds.length) * 100) : 0;
      return { name: p.name, pct };
    });
    const topProp = propOccupancies.sort((a, b) => b.pct - a.pct)[0];

    if (q.includes("overdue")) {
      return `[DEMO SIMULATION — No live AI API] Overdue rent totals ${formatINR(
        metrics.overdueRent
      )}. Overdue tenants: ${overdueList.join(", ") || "None"}.`;
    }
    if (q.includes("pending")) {
      return `[DEMO SIMULATION — No live AI API] Total pending rent across active tenants is ${formatINR(
        metrics.rentPending
      )} out of ${formatINR(metrics.rentExpected)} expected.`;
    }
    if (q.includes("occupancy") || q.includes("property")) {
      return `[DEMO SIMULATION — No live AI API] Highest occupancy is ${topProp?.name} at ${topProp?.pct}%. Overall portfolio occupancy is ${metrics.occupancyRate}% (${metrics.occupiedBeds}/${metrics.totalBeds} beds).`;
    }
    if (q.includes("expense")) {
      return `[DEMO SIMULATION — No live AI API] Recorded monthly expenses are ${formatINR(
        metrics.monthlyExpenses
      )}, leaving an estimated operating surplus of ${formatINR(metrics.estimatedSurplus)}.`;
    }
    return `[DEMO SIMULATION — No live AI API] Summary: ${metrics.totalProperties} properties, ${metrics.occupancyRate}% occupancy, ${formatINR(
      metrics.rentCollected
    )} collected, ${formatINR(metrics.rentPending)} pending, and ${formatINR(
      metrics.estimatedSurplus
    )} estimated surplus.`;
  };

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    if (effectiveMode === "ai_business" && !aiBusinessUnlocked) {
      checkFeature("ai_owner_assistant", "AI Business Assistant (AI Pro)");
      return;
    }

    const userMsg: ChatMessage = {
      id: nextMsgId("u"),
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      mode: effectiveMode,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    setTimeout(() => {
      const reply: ChatMessage = {
        id: nextMsgId("a"),
        role: "assistant",
        content: generateDemoResponse(trimmed, effectiveMode),
        timestamp: new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        mode: effectiveMode,
        isDemo: true,
      };
      setMessages((prev) => [...prev, reply]);
      if (effectiveMode === "ai_business") {
        incrementAiQueryUsage();
      }
      setLoading(false);
    }, 550);
  };

  const visibleMessages = messages.filter((m) => m.mode === effectiveMode);

  const modes: {
    id: ChatbotMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    locked?: boolean;
  }[] = [
    { id: "help_bot", label: "Help Bot", icon: HelpCircle },
    { id: "tenant_assistant", label: "Tenant Assistant", icon: User },
    ...(role === "owner"
      ? [
          {
            id: "ai_business" as ChatbotMode,
            label: "AI Business (Pro)",
            icon: Sparkles,
            locked: !aiBusinessUnlocked,
          },
        ]
      : []),
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-11rem)] lg:h-[calc(100vh-7.5rem)] space-y-3">
      {/* Header & Demo Banner */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">AI Assistant</h1>
            <Badge variant="warning">DEMO RESPONSES ONLY</Badge>
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            Phase 1 uses simulated demo replies only — no live AI API connected yet.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-1.5">
          {modes.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  mode === m.id
                    ? "bg-[#1D4ED8] text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {m.label}
                {m.locked && <Lock className="h-3 w-3 opacity-80" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Container */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40">
          {visibleMessages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-2.5",
                msg.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {msg.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={cn(
                  "max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs",
                  msg.role === "user"
                    ? "bg-[#1D4ED8] text-white rounded-br-xs"
                    : "bg-white border border-slate-200 text-slate-800 rounded-bl-xs"
                )}
              >
                <p className="leading-relaxed">{msg.content}</p>
                <span
                  className={cn(
                    "mt-1 block text-[10px]",
                    msg.role === "user" ? "text-[#EFF6FF]" : "text-slate-400"
                  )}
                >
                  {msg.timestamp} {msg.isDemo ? "• Demo reply" : ""}
                </span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
                <Bot className="h-4 w-4 animate-pulse" />
              </div>
              <span>Generating demo response...</span>
            </div>
          )}
        </div>

        {/* Suggested Prompts */}
        <div className="border-t border-slate-100 bg-white px-4 py-2.5 flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SUGGESTED_PROMPTS[effectiveMode].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSend(prompt)}
              className="shrink-0 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#1E293B] hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          className="border-t border-slate-200 bg-white p-3 flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
        >
          <input
            type="text"
            aria-label="Ask AI assistant"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "ai_business" && !aiBusinessUnlocked
                ? "AI Business Assistant requires AI Pro (click Send to preview upgrade prompt)"
                : "Ask a question..."
            }
            className="flex-1 h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
