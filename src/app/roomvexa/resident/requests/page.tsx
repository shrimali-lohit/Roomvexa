"use client";

import React, { useState } from "react";
import { Image as ImageIcon, Plus, Wrench } from "lucide-react";
import {
  useRoomvexa,
  type ResidentRequestItem,
} from "@/components/roomvexa/mock-context";
import {
  RvBadge,
  RvButton,
  RvCard,
  RvDrawer,
  RvInput,
  RvModal,
  RvSelect,
} from "@/components/roomvexa/ui";

const CATEGORIES: ResidentRequestItem["category"][] = [
  "Plumbing",
  "Electrical",
  "Cleaning",
  "Wi-Fi",
  "Furniture",
  "Security",
  "Other",
];

export default function ResidentRequestsPage() {
  const {
    residentRequests,
    addResidentRequest,
    advanceResidentRequestStatus,
  } = useRoomvexa();
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedReq, setSelectedReq] = useState<ResidentRequestItem | null>(
    null
  );

  const [category, setCategory] =
    useState<ResidentRequestItem["category"]>("Plumbing");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] =
    useState<ResidentRequestItem["priority"]>("Medium");
  const [attachmentName, setAttachmentName] = useState("");

  const activeSelected = selectedReq
    ? residentRequests.find((r) => r.id === selectedReq.id) ?? selectedReq
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Requests &amp; Complaints
          </h1>
          <p className="text-xs text-slate-500">
            Log maintenance issues and track resolution progress
          </p>
        </div>
        <RvButton size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New Request
        </RvButton>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {residentRequests.map((req) => (
          <RvCard key={req.id} className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1D4ED8] flex items-center gap-1.5">
                <Wrench className="h-3.5 w-3.5" />
                {req.code} • {req.category}
              </span>
              <RvBadge
                tone={
                  req.priority === "High"
                    ? "danger"
                    : req.priority === "Medium"
                    ? "warning"
                    : "neutral"
                }
              >
                {req.priority}
              </RvBadge>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{req.title}</h3>
              <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                {req.description}
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
              <RvBadge
                tone={
                  req.status === "Resolved"
                    ? "success"
                    : req.status === "In Progress"
                    ? "blue"
                    : "warning"
                }
              >
                {req.status}
              </RvBadge>
              <RvButton
                size="sm"
                variant="outline"
                onClick={() => setSelectedReq(req)}
              >
                Track Status
              </RvButton>
            </div>
          </RvCard>
        ))}
      </div>

      <RvModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Maintenance / Complaint"
        description="Submit a request to your property team (Mock)"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            addResidentRequest({
              category,
              title: title.trim(),
              description: description.trim() || title.trim(),
              priority,
              attachmentName: attachmentName || undefined,
            });
            setTitle("");
            setDescription("");
            setAttachmentName("");
            setCreateOpen(false);
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            <RvSelect
              aria-label="Category"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as ResidentRequestItem["category"])
              }
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </RvSelect>
            <RvSelect
              aria-label="Priority"
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as ResidentRequestItem["priority"])
              }
            >
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
            </RvSelect>
          </div>
          <RvInput
            placeholder="Short title (e.g. Leaking sink tap)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3 text-base sm:text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setAttachmentName("room-photo-mock.jpg")}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] py-2.5 text-xs text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <ImageIcon className="h-4 w-4 text-[#1D4ED8]" />
            {attachmentName
              ? `Attached: ${attachmentName}`
              : "Attach Photo (Mock UI)"}
          </button>
          <div className="flex justify-end gap-2 pt-2">
            <RvButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </RvButton>
            <RvButton type="submit" size="sm">
              Submit Request
            </RvButton>
          </div>
        </form>
      </RvModal>

      <RvDrawer
        open={activeSelected !== null}
        onClose={() => setSelectedReq(null)}
        title={activeSelected ? `${activeSelected.code} — ${activeSelected.category}` : ""}
      >
        {activeSelected && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-slate-50 p-3 space-y-1.5">
              <p className="font-bold text-slate-900">{activeSelected.title}</p>
              <p className="text-slate-600">{activeSelected.description}</p>
              <p className="text-slate-400">
                Created: {activeSelected.createdAt}
                {activeSelected.attachmentName
                  ? ` • Attachment: ${activeSelected.attachmentName}`
                  : ""}
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-slate-900">Status Timeline</p>
              {(
                ["Submitted", "Acknowledged", "In Progress", "Resolved"] as const
              ).map((step) => {
                const order = [
                  "Submitted",
                  "Acknowledged",
                  "In Progress",
                  "Resolved",
                ];
                const done =
                  order.indexOf(step) <= order.indexOf(activeSelected.status);
                return (
                  <div
                    key={step}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                      done
                        ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] font-semibold"
                        : "border-slate-100 text-slate-400"
                    }`}
                  >
                    <span>{step}</span>
                    {done && <span>✓</span>}
                  </div>
                );
              })}
            </div>

            {activeSelected.status !== "Resolved" && (
              <RvButton
                size="sm"
                className="w-full"
                onClick={() => advanceResidentRequestStatus(activeSelected.id)}
              >
                Simulate Next Status Step
              </RvButton>
            )}
          </div>
        )}
      </RvDrawer>
    </div>
  );
}
