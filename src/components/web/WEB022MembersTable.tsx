"use client";

import React, { useMemo, useState } from "react";
import { Info, MoreHorizontal, Search, Users } from "lucide-react";
import type {
  OrganizationInvitation,
  OrganizationMember,
  OrgRole,
} from "@/types/org";
import type { WEB022DrawerTarget } from "@/components/web/WEB022MemberDrawer";

interface WEB022MembersTableProps {
  members: OrganizationMember[];
  invitations: OrganizationInvitation[];
  isOrgAdminOrOwner: boolean;
  currentUserId: string | null;
  currentUserEmail: string | null;
  currentUserName: string | null;
  fetchedAtMs: number;
  loading: boolean;
  onSelectTarget: (target: WEB022DrawerTarget) => void;
}

type DirectoryEntry =
  | {
      key: string;
      kind: "member";
      member: OrganizationMember;
      displayName: string;
      subLabel: string;
      initials: string;
      role: OrgRole;
      status: string;
      dateLabel: string;
      searchText: string;
      isSelf: boolean;
    }
  | {
      key: string;
      kind: "invitation";
      invitation: OrganizationInvitation;
      displayName: string;
      subLabel: string;
      initials: string;
      role: OrgRole;
      status: string;
      dateLabel: string;
      searchText: string;
      isSelf: false;
    };

const PAGE_SIZE = 8;

const ROLE_LABELS: Record<OrgRole, string> = {
  owner: "Owner",
  admin: "Admin",
  manager: "Property Manager",
  caretaker: "Caretaker",
};

function getInitials(label: string): string {
  const cleaned = label.trim();
  if (!cleaned) return "TM";
  const parts = cleaned.split(/[\s@.]+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function statusClassName(status: string): string {
  if (status === "Active" || status === "Accepted") {
    return "web-022-status web-022-status--active";
  }
  if (status === "Pending") {
    return "web-022-status web-022-status--pending";
  }
  if (status === "Suspended" || status === "Revoked") {
    return "web-022-status web-022-status--suspended";
  }
  return "web-022-status web-022-status--inactive";
}

export function WEB022MembersTable({
  members,
  invitations,
  isOrgAdminOrOwner,
  currentUserId,
  currentUserEmail,
  currentUserName,
  fetchedAtMs,
  loading,
  onSelectTarget,
}: WEB022MembersTableProps) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const entries = useMemo<DirectoryEntry[]>(() => {
    const memberEntries: DirectoryEntry[] = members.map((member) => {
      const isSelf = Boolean(currentUserId && member.userId === currentUserId);
      const shortUuid = member.userId.slice(0, 8);
      const displayName = isSelf
        ? currentUserName || "You (Current Member)"
        : `Member ${shortUuid}`;
      const subLabel = isSelf
        ? currentUserEmail || `User ID ${shortUuid}…`
        : `ID ${shortUuid}… · Colleague email hidden`;

      return {
        key: `member-${member.id}`,
        kind: "member",
        member,
        displayName,
        subLabel,
        initials: isSelf
          ? getInitials(currentUserName || currentUserEmail || "YO")
          : shortUuid.slice(0, 2).toUpperCase(),
        role: member.role,
        status: member.status,
        dateLabel: `Joined ${formatShortDate(member.createdAt)} · Updated ${formatShortDate(member.updatedAt)}`,
        searchText: [
          displayName,
          subLabel,
          member.userId,
          ROLE_LABELS[member.role],
        ]
          .join(" ")
          .toLowerCase(),
        isSelf,
      };
    });

    const inviteEntries: DirectoryEntry[] = isOrgAdminOrOwner
      ? invitations.map((inv) => {
          const isPastExpiry =
            inv.status === "Pending" &&
            fetchedAtMs > 0 &&
            new Date(inv.expiresAt).getTime() <= fetchedAtMs;
          const dateLabel =
            inv.status === "Accepted" && inv.acceptedAt
              ? `Accepted ${formatShortDate(inv.acceptedAt)}`
              : `Sent ${formatShortDate(inv.createdAt)} · Exp ${formatShortDate(inv.expiresAt)}${isPastExpiry ? " (Past expiry)" : ""}`;

          return {
            key: `invite-${inv.id}`,
            kind: "invitation",
            invitation: inv,
            displayName: inv.email,
            subLabel: `Invitation · ${inv.status}`,
            initials: getInitials(inv.email),
            role: inv.role,
            status: inv.status,
            dateLabel,
            searchText: [inv.email, ROLE_LABELS[inv.role], inv.status]
              .join(" ")
              .toLowerCase(),
            isSelf: false,
          };
        })
      : [];

    return [...memberEntries, ...inviteEntries];
  }, [
    members,
    invitations,
    isOrgAdminOrOwner,
    currentUserId,
    currentUserEmail,
    currentUserName,
    fetchedAtMs,
  ]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((entry) => {
      // By default ("All statuses"), show all members plus Pending invitations
      // so historical Revoked/Expired/Accepted invitations do not clutter the directory
      // unless explicitly filtered.
      if (!statusFilter && entry.kind === "invitation" && entry.status !== "Pending") {
        return false;
      }
      if (roleFilter && entry.role !== roleFilter) {
        return false;
      }
      if (statusFilter && entry.status !== statusFilter) {
        return false;
      }
      if (q && !entry.searchText.includes(q)) {
        return false;
      }
      return true;
    });
  }, [entries, search, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageEntries = filteredEntries.slice(startIndex, startIndex + PAGE_SIZE);

  const visibleDefaultCount = entries.filter(
    (entry) =>
      entry.kind === "member" ||
      (entry.kind === "invitation" && entry.status === "Pending")
  ).length;

  return (
    <section className="web-022-panel" aria-label="Team directory">
      <div className="web-022-panelhead">
        <h2>
          Members{" "}
          <span style={{ color: "#98a2b3", fontWeight: 500 }}>
            ({visibleDefaultCount})
          </span>
        </h2>
        <span className="text-xs text-slate-500">
          Organization-scoped RBAC directory
        </span>
      </div>

      <div className="web-022-toolbar">
        <div className="web-022-search">
          <Search className="web-022-search-icon h-4 w-4" aria-hidden="true" />
          <input
            aria-label="Search members or pending invitations"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={
              isOrgAdminOrOwner
                ? "Search by member ID or invited email…"
                : "Search by member ID or role…"
            }
          />
        </div>

        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All roles</option>
          <option value="owner">Owner</option>
          <option value="admin">Admin</option>
          <option value="manager">Property Manager</option>
          <option value="caretaker">Caretaker</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All active &amp; pending</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Suspended">Suspended</option>
          {isOrgAdminOrOwner && (
            <>
              <option value="Pending">Pending invitations</option>
              <option value="Revoked">Revoked invitations</option>
              <option value="Expired">Expired invitations</option>
              <option value="Accepted">Accepted invitations</option>
            </>
          )}
        </select>
      </div>

      <div className="web-022-notice-strip">
        <Info className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-0.5" />
        <span>
          Colleague names, colleague emails, and last-active timestamps are not
          exposed by the current membership service. Only your own verified
          identity and organization member IDs are shown.
        </span>
      </div>

      {loading && entries.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-500">
          Loading organization team directory...
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="p-8 text-center space-y-2">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <Users className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-slate-900">
            No matching members or invitations
          </p>
          <p className="text-xs text-slate-500">
            Try adjusting your search term or clearing the role/status filters.
          </p>
        </div>
      ) : (
        <div className="web-022-tablewrap">
          <table className="web-022-table">
            <thead>
              <tr>
                <th>MEMBER</th>
                <th>ROLE</th>
                <th>PROPERTY ACCESS</th>
                <th>STATUS</th>
                <th>JOINED / UPDATED</th>
                <th className="text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {pageEntries.map((entry) => (
                <tr key={entry.key}>
                  <td>
                    <div className="web-022-person">
                      <div
                        className={
                          entry.kind === "invitation"
                            ? "web-022-pic web-022-pic--invite"
                            : "web-022-pic"
                        }
                      >
                        {entry.initials}
                      </div>
                      <div className="web-022-person-text">
                        <span className="web-022-person-name">
                          {entry.displayName}
                        </span>
                        <span className="web-022-person-sub">
                          {entry.subLabel}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="web-022-role">{ROLE_LABELS[entry.role]}</td>
                  <td className="web-022-scope">Organization-wide access</td>
                  <td>
                    <span className={statusClassName(entry.status)}>
                      {entry.status}
                    </span>
                  </td>
                  <td className="web-022-date">{entry.dateLabel}</td>
                  <td className="text-right">
                    <button
                      type="button"
                      className="web-022-action-btn"
                      aria-label={`View or manage ${entry.displayName}`}
                      onClick={() =>
                        onSelectTarget(
                          entry.kind === "member"
                            ? { kind: "member", member: entry.member }
                            : { kind: "invitation", invitation: entry.invitation }
                        )
                      }
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                      <span>
                        {entry.kind === "invitation"
                          ? "Details"
                          : isOrgAdminOrOwner &&
                              entry.role !== "owner" &&
                              !entry.isSelf
                            ? "Manage"
                            : "View"}
                      </span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="web-022-tablefoot">
        <span>
          {filteredEntries.length === 0
            ? "Showing 0 results"
            : `Showing ${startIndex + 1}–${startIndex + pageEntries.length} of ${filteredEntries.length} matching records`}
        </span>

        <div className="web-022-pages" aria-label="Pagination">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
          >
            ‹
          </button>
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
            (pageNum) => (
              <button
                key={pageNum}
                type="button"
                aria-current={pageNum === currentPage ? "page" : undefined}
                onClick={() => setPage(pageNum)}
              >
                {pageNum}
              </button>
            )
          )}
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Next page"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
