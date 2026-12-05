"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import { useSuperAdmin } from "@/components/roomvexa/admin-mock-context";
import type {
  AdminAuditEntry,
  AdminSupportTicket,
} from "@/lib/roomvexa-admin-mock";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvDrawer,
  RvInput,
  RvSelect,
  RvTabs,
} from "@/components/roomvexa/ui";

export default function AdminSupportAndAuditPage() {
  const { tickets, auditLogs, updateTicket } = useSuperAdmin();
  const [tab, setTab] = useState<"tickets" | "audit">("tickets");

  // Tickets state
  const [tSearch, setTSearch] = useState("");
  const [tStatus, setTStatus] = useState("all");
  const [tPriority, setTPriority] = useState("all");
  const [selectedTicket, setSelectedTicket] =
    useState<AdminSupportTicket | null>(null);
  const [replyText, setReplyText] = useState("");

  // Audit state
  const [aSearch, setASearch] = useState("");
  const [aEntity, setAEntity] = useState("all");
  const [selectedAudit, setSelectedAudit] = useState<AdminAuditEntry | null>(
    null
  );

  const filteredTickets = tickets.filter((t) => {
    const q = tSearch.trim().toLowerCase();
    return (
      (!q ||
        t.subject.toLowerCase().includes(q) ||
        t.organizationName.toLowerCase().includes(q)) &&
      (tStatus === "all" || t.status === tStatus) &&
      (tPriority === "all" || t.priority === tPriority)
    );
  });

  const filteredAudit = auditLogs.filter((a) => {
    const q = aSearch.trim().toLowerCase();
    return (
      (!q ||
        a.action.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q)) &&
      (aEntity === "all" || a.entity === aEntity)
    );
  });

  const activeTicket = selectedTicket
    ? tickets.find((t) => t.id === selectedTicket.id) ?? selectedTicket
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Support &amp; Audit Logs
          </h1>
          <p className="text-xs text-slate-500">
            Customer support queue &amp; platform audit trail (Mock Data)
          </p>
        </div>
        <RvTabs
          tabs={[
            { id: "tickets", label: "Support Tickets", count: tickets.length },
            { id: "audit", label: "Audit Log", count: auditLogs.length },
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === "tickets" ? (
        <div className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <RvInput
                value={tSearch}
                onChange={(e) => setTSearch(e.target.value)}
                placeholder="Search tickets..."
                className="pl-9"
              />
            </div>
            <RvSelect value={tStatus} onChange={(e) => setTStatus(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Waiting">Waiting</option>
              <option value="Resolved">Resolved</option>
            </RvSelect>
            <RvSelect value={tPriority} onChange={(e) => setTPriority(e.target.value)}>
              <option value="all">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </RvSelect>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredTickets.map((t) => (
              <RvCard key={t.id} className="p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1D4ED8]">
                    {t.id} • {t.category}
                  </span>
                  <RvBadge
                    tone={
                      t.priority === "Urgent" || t.priority === "High"
                        ? "danger"
                        : "warning"
                    }
                  >
                    {t.priority}
                  </RvBadge>
                </div>
                <p className="text-sm font-bold text-slate-900">{t.subject}</p>
                <p className="text-slate-500">
                  {t.organizationName} • Agent: {t.assignedAgent}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <RvBadge
                    tone={t.status === "Resolved" ? "success" : "blue"}
                  >
                    {t.status}
                  </RvBadge>
                  <RvButton
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedTicket(t)}
                  >
                    Manage Ticket
                  </RvButton>
                </div>
              </RvCard>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <RvInput
                value={aSearch}
                onChange={(e) => setASearch(e.target.value)}
                placeholder="Search audit logs..."
                className="pl-9"
              />
            </div>
            <RvSelect
              value={aEntity}
              onChange={(e) => setAEntity(e.target.value)}
              className="sm:w-48"
            >
              <option value="all">All Entities</option>
              <option value="Organization">Organization</option>
              <option value="Subscription">Subscription</option>
              <option value="Plan">Plan</option>
              <option value="Coupon">Coupon</option>
              <option value="Market">Market</option>
              <option value="SupportTicket">SupportTicket</option>
            </RvSelect>
          </div>

          <RvCard className="divide-y divide-slate-100">
            {filteredAudit.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between text-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <RvBadge tone="navy">{entry.action}</RvBadge>
                    <span className="font-semibold text-slate-900">
                      {entry.entity} ({entry.entityId})
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600">{entry.summary}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-slate-400">
                    {entry.timestamp}
                  </span>
                  <RvButton
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelectedAudit(entry)}
                  >
                    View
                  </RvButton>
                </div>
              </div>
            ))}
          </RvCard>
        </div>
      )}

      {/* Ticket Detail Drawer */}
      <RvDrawer
        open={activeTicket !== null}
        onClose={() => setSelectedTicket(null)}
        title={activeTicket ? `${activeTicket.id} — ${activeTicket.subject}` : ""}
      >
        {activeTicket && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-slate-50 p-3 space-y-1">
              <p>Organization: <strong>{activeTicket.organizationName}</strong></p>
              <p>Created: <strong>{activeTicket.createdDate}</strong></p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <RvSelect
                aria-label="Ticket status"
                value={activeTicket.status}
                onChange={(e) =>
                  updateTicket(activeTicket.id, {
                    status: e.target.value as AdminSupportTicket["status"],
                  })
                }
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Waiting">Waiting</option>
                <option value="Resolved">Resolved</option>
              </RvSelect>
              <RvSelect
                aria-label="Assigned agent"
                value={activeTicket.assignedAgent}
                onChange={(e) =>
                  updateTicket(activeTicket.id, {
                    assignedAgent: e.target.value,
                  })
                }
              >
                <option value="Neha Sharma">Neha Sharma</option>
                <option value="Alex Rivera">Alex Rivera</option>
                <option value="Samir Patel">Samir Patel</option>
              </RvSelect>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-slate-900">Replies</p>
              {activeTicket.replies.length === 0 ? (
                <p className="text-slate-400">No replies yet.</p>
              ) : (
                activeTicket.replies.map((r, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-2.5">
                    <p className="font-semibold text-slate-900">{r.author}</p>
                    <p className="mt-0.5 text-slate-600">{r.message}</p>
                  </div>
                ))
              )}
            </div>

            <form
              className="space-y-2 pt-2 border-t border-slate-100"
              onSubmit={(e) => {
                e.preventDefault();
                if (!replyText.trim()) return;
                updateTicket(activeTicket.id, { reply: replyText.trim() });
                setReplyText("");
              }}
            >
              <RvInput
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a mock reply..."
              />
              <RvButton type="submit" size="sm" className="w-full">
                Send Mock Reply
              </RvButton>
            </form>
          </div>
        )}
      </RvDrawer>

      {/* Audit Detail Drawer */}
      <RvDrawer
        open={selectedAudit !== null}
        onClose={() => setSelectedAudit(null)}
        title="Audit Event Details (Mock)"
      >
        {selectedAudit && (
          <div className="space-y-2 text-xs rounded-xl bg-slate-50 p-4">
            <p>Action: <strong>{selectedAudit.action}</strong></p>
            <p>Actor: <strong>{selectedAudit.actor}</strong></p>
            <p>Entity: <strong>{selectedAudit.entity} ({selectedAudit.entityId})</strong></p>
            <p>Timestamp: <strong>{selectedAudit.timestamp}</strong></p>
            <p className="pt-2 border-t border-slate-200">{selectedAudit.summary}</p>
          </div>
        )}
      </RvDrawer>
    </div>
  );
}
