"use client";

import React, { useState } from "react";
import { Megaphone, Search } from "lucide-react";
import {
  useRoomvexa,
  type ResidentNoticeItem,
} from "@/components/roomvexa/mock-context";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvDrawer,
  RvInput,
  RvSelect,
} from "@/components/roomvexa/ui";

export default function ResidentNoticesPage() {
  const { residentNotices, toggleResidentNoticeRead } = useRoomvexa();
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("all");
  const [selectedNotice, setSelectedNotice] =
    useState<ResidentNoticeItem | null>(null);

  const filtered = residentNotices.filter((n) => {
    const matchSearch =
      !search.trim() ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.summary.toLowerCase().includes(search.toLowerCase());
    const matchCat = cat === "all" || n.category === cat;
    return matchSearch && matchCat;
  });

  const activeNotice = selectedNotice
    ? residentNotices.find((n) => n.id === selectedNotice.id) ?? selectedNotice
    : null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Property Notices</h1>
        <p className="text-xs text-slate-500">
          Announcements, maintenance schedules &amp; rules
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <RvInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notices..."
            className="pl-9"
          />
        </div>
        <RvSelect
          aria-label="Filter notices by category"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="sm:w-44"
        >
          <option value="all">All Categories</option>
          <option value="Rent">Rent</option>
          <option value="Maintenance">Maintenance</option>
          <option value="Cleaning">Cleaning</option>
          <option value="Rules">Rules</option>
          <option value="Community">Community</option>
        </RvSelect>
      </div>

      <div className="space-y-3">
        {filtered.map((n) => (
          <RvCard
            key={n.id}
            className={`p-4 space-y-2 ${
              !n.read ? "border-[#BFDBFE] bg-[#EFF6FF]" : ""
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <RvBadge
                  tone={n.priority === "Important" ? "warning" : "blue"}
                >
                  {n.priority === "Important" ? "Important" : n.category}
                </RvBadge>
                {!n.read && <RvBadge tone="success">Unread</RvBadge>}
              </div>
              <span className="text-[11px] text-slate-400">{n.date}</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Megaphone className="h-4 w-4 text-[#1D4ED8] shrink-0" />
              {n.title}
            </h3>
            <p className="text-xs text-slate-600">{n.summary}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <RvButton
                size="sm"
                variant="outline"
                onClick={() => setSelectedNotice(n)}
              >
                Read Details
              </RvButton>
              <RvButton
                size="sm"
                variant="ghost"
                onClick={() => toggleResidentNoticeRead(n.id)}
              >
                Mark as {n.read ? "Unread" : "Read"}
              </RvButton>
            </div>
          </RvCard>
        ))}
      </div>

      <RvDrawer
        open={activeNotice !== null}
        onClose={() => setSelectedNotice(null)}
        title={activeNotice?.title ?? "Notice Details"}
      >
        {activeNotice && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <RvBadge tone="blue">{activeNotice.category}</RvBadge>
              <span className="text-slate-400">{activeNotice.date}</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {activeNotice.body}
            </p>
            <RvButton
              size="sm"
              variant="outline"
              onClick={() => toggleResidentNoticeRead(activeNotice.id)}
            >
              Mark as {activeNotice.read ? "Unread" : "Read"}
            </RvButton>
          </div>
        )}
      </RvDrawer>
    </div>
  );
}
