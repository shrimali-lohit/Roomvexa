"use client";

import React, { createContext, useContext, useState } from "react";
import {
  formatGlobalCurrencyPreview,
  GLOBAL_MARKET_PROFILES,
} from "@/config/roomvexa-markets";
import {
  INITIAL_MOCK_NOTIFICATIONS,
  INITIAL_MOCK_PAYMENTS,
  INITIAL_MOCK_RESIDENTS,
  INITIAL_MOCK_ROOMS,
  INITIAL_MOCK_STAFF,
  INITIAL_MOCK_TICKETS,
  INITIAL_WHATSAPP_LOGS,
  INITIAL_WHATSAPP_RULES,
  MARKET_RENT_SCALE,
  MOCK_PROPERTIES_BY_MARKET,
  type MockNotification,
  type MockPayment,
  type MockProperty,
  type MockResident,
  type MockRoom,
  type MockStaff,
  type MockTicket,
  type MockWhatsAppLog,
  type MockWhatsAppRule,
} from "@/lib/roomvexa-mock";
import type {
  GlobalMarketCode,
  GlobalMarketProfile,
  GlobalMockRole,
} from "@/types/roomvexa-global";

export interface ResidentRequestItem {
  id: string;
  code: string;
  category:
    | "Plumbing"
    | "Electrical"
    | "Cleaning"
    | "Wi-Fi"
    | "Furniture"
    | "Security"
    | "Other";
  title: string;
  description: string;
  priority: "Low" | "Medium" | "High";
  status: "Submitted" | "Acknowledged" | "In Progress" | "Resolved";
  attachmentName?: string;
  createdAt: string;
}

export interface ResidentNoticeItem {
  id: string;
  title: string;
  category: "Rent" | "Maintenance" | "Cleaning" | "Rules" | "Community";
  priority: "Important" | "Normal";
  date: string;
  summary: string;
  body: string;
  read: boolean;
}

export interface ResidentProfilePrefs {
  emergencyContactName: string;
  emergencyContactPhone: string;
  rentReminders: boolean;
  maintenanceUpdates: boolean;
  communityNotices: boolean;
}

interface RoomvexaContextValue {
  marketCode: GlobalMarketCode;
  setMarketCode: (code: GlobalMarketCode) => void;
  market: GlobalMarketProfile;
  mockRole: GlobalMockRole;
  setMockRole: (role: GlobalMockRole) => void;
  selectedPropertyId: string;
  setSelectedPropertyId: (id: string) => void;
  dateRange: string;
  setDateRange: (range: string) => void;
  properties: MockProperty[];
  rooms: MockRoom[];
  residents: MockResident[];
  payments: MockPayment[];
  tickets: MockTicket[];
  staffList: MockStaff[];
  notifications: MockNotification[];
  whatsappRules: MockWhatsAppRule[];
  whatsappLogs: MockWhatsAppLog[];
  toastMessage: string | null;
  showToast: (msg: string) => void;
  clearToast: () => void;
  formatMoney: (multiplierOrAmount: number, isScaled?: boolean) => string;
  addMockProperty: (input: { name: string; city: string; propertyType: string; totalRooms: number }) => void;
  addMockRoom: (input: { propertyId: string; number: string; roomType: MockRoom["roomType"]; capacity: number }) => void;
  addMockResident: (input: { name: string; phone: string; propertyId: string; roomNumber: string }) => void;
  collectMockRent: (residentId: string) => void;
  updateTicketStatus: (ticketId: string, status: MockTicket["status"]) => void;
  addMockTicket: (input: { kind: MockTicket["kind"]; title: string; propertyId: string; roomNumber: string; priority: MockTicket["priority"] }) => void;
  toggleWhatsAppRule: (ruleId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toggleStaffPermission: (staffId: string, key: keyof MockStaff["permissions"]) => void;
  residentRequests: ResidentRequestItem[];
  addResidentRequest: (input: {
    category: ResidentRequestItem["category"];
    title: string;
    description: string;
    priority: ResidentRequestItem["priority"];
    attachmentName?: string;
  }) => void;
  advanceResidentRequestStatus: (id: string) => void;
  residentNotices: ResidentNoticeItem[];
  toggleResidentNoticeRead: (id: string) => void;
  residentPrefs: ResidentProfilePrefs;
  updateResidentProfile: (input: {
    phone: string;
    email: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
  }) => void;
  toggleResidentPref: (
    key: "rentReminders" | "maintenanceUpdates" | "communityNotices"
  ) => void;
}

const RoomvexaContext = createContext<RoomvexaContextValue | null>(null);

export function useRoomvexa() {
  const ctx = useContext(RoomvexaContext);
  if (!ctx) {
    throw new Error("useRoomvexa must be used inside RoomvexaMockProvider");
  }
  return ctx;
}

export function RoomvexaMockProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [marketCode, setMarketCodeState] = useState<GlobalMarketCode>("IN");
  const [mockRole, setMockRole] = useState<GlobalMockRole>("owner");
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("Nov 2026");
  const [customProperties, setCustomProperties] = useState<MockProperty[]>([]);
  const [rooms, setRooms] = useState<MockRoom[]>(INITIAL_MOCK_ROOMS);
  const [residents, setResidents] = useState<MockResident[]>(INITIAL_MOCK_RESIDENTS);
  const [payments, setPayments] = useState<MockPayment[]>(INITIAL_MOCK_PAYMENTS);
  const [tickets, setTickets] = useState<MockTicket[]>(INITIAL_MOCK_TICKETS);
  const [staffList, setStaffList] = useState<MockStaff[]>(INITIAL_MOCK_STAFF);
  const [notifications, setNotifications] = useState<MockNotification[]>(INITIAL_MOCK_NOTIFICATIONS);
  const [whatsappRules, setWhatsappRules] = useState<MockWhatsAppRule[]>(INITIAL_WHATSAPP_RULES);
  const [whatsappLogs] = useState<MockWhatsAppLog[]>(INITIAL_WHATSAPP_LOGS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [residentRequests, setResidentRequests] = useState<ResidentRequestItem[]>([
    {
      id: "rr-1",
      code: "REQ-301",
      category: "Wi-Fi",
      title: "Evening Wi-Fi speed drop in Room 102",
      description: "Signal weakens after 8:30 PM near the study desk.",
      priority: "Medium",
      status: "In Progress",
      createdAt: "2026-11-24",
    },
    {
      id: "rr-2",
      code: "REQ-298",
      category: "Plumbing",
      title: "Bathroom tap washer replacement",
      description: "Minor drip from cold water tap.",
      priority: "Low",
      status: "Resolved",
      createdAt: "2026-11-12",
    },
  ]);
  const [residentNotices, setResidentNotices] = useState<ResidentNoticeItem[]>([
    {
      id: "rn-1",
      title: "Monthly Rent Due Reminder",
      category: "Rent",
      priority: "Important",
      date: "2026-11-25",
      summary: "Please clear any remaining cycle balance by the 5th.",
      body: "Friendly reminder to settle your monthly rent via your preferred payment method before the 5th to avoid late reminders.",
      read: false,
    },
    {
      id: "rn-2",
      title: "Overhead Water Tank Cleaning",
      category: "Maintenance",
      priority: "Important",
      date: "2026-11-23",
      summary: "Water supply paused Sunday 10:00 AM – 12:00 PM.",
      body: "Scheduled tank sanitization will take place this Sunday between 10:00 AM and 12:00 PM. Please store water in advance.",
      read: false,
    },
    {
      id: "rn-3",
      title: "Weekly Common Area Deep Cleaning",
      category: "Cleaning",
      priority: "Normal",
      date: "2026-11-20",
      summary: "Housekeeping schedule updated for Tuesdays & Fridays.",
      body: "Common lounges, corridors, and shared kitchens will be deep-cleaned every Tuesday and Friday morning from 9:30 AM.",
      read: true,
    },
    {
      id: "rn-4",
      title: "Updated Guest & Quiet Hours Guidelines",
      category: "Rules",
      priority: "Normal",
      date: "2026-11-15",
      summary: "Quiet hours begin at 11:00 PM across all floors.",
      body: "To ensure everyone can rest and study comfortably, please keep corridor and lounge noise low after 11:00 PM.",
      read: true,
    },
  ]);
  const [residentPrefs, setResidentPrefs] = useState<ResidentProfilePrefs>({
    emergencyContactName: "Suresh Nair (Father)",
    emergencyContactPhone: "98450 11223",
    rentReminders: true,
    maintenanceUpdates: true,
    communityNotices: true,
  });

  const market = GLOBAL_MARKET_PROFILES[marketCode];
  const baseScale = MARKET_RENT_SCALE[marketCode];
  const properties = [
    ...MOCK_PROPERTIES_BY_MARKET[marketCode],
    ...customProperties,
  ];

  const setMarketCode = (code: GlobalMarketCode) => {
    setMarketCodeState(code);
    setSelectedPropertyId("all");
  };

  const showToast = (msg: string) => setToastMessage(msg);
  const clearToast = () => setToastMessage(null);

  const formatMoney = (multiplierOrAmount: number, isScaled = true) => {
    const val = isScaled
      ? Math.round(multiplierOrAmount * baseScale)
      : multiplierOrAmount;
    return formatGlobalCurrencyPreview(val, market);
  };

  const addMockProperty: RoomvexaContextValue["addMockProperty"] = (input) => {
    const next: MockProperty = {
      id: `rv-custom-${Date.now()}`,
      name: input.name,
      city: input.city,
      address: "Central District",
      postalCode: market.code === "IN" ? "560001" : "10001",
      propertyType: input.propertyType,
      totalRooms: input.totalRooms,
      totalBeds: input.totalRooms * 2,
      occupiedBeds: 0,
      status: "Active",
    };
    setCustomProperties((prev) => [next, ...prev]);
    showToast(`Added ${input.name} (Mock Preview)`);
  };

  const addMockRoom: RoomvexaContextValue["addMockRoom"] = (input) => {
    const beds = Array.from({ length: input.capacity }, (_, i) => ({
      id: `b-${Date.now()}-${i}`,
      label: `Bed ${String.fromCharCode(65 + i)}`,
      status: "Vacant" as const,
      monthlyRate: 1,
    }));
    const next: MockRoom = {
      id: `rm-${Date.now()}`,
      propertyId: input.propertyId,
      number: input.number,
      floor: "New Floor",
      roomType: input.roomType,
      capacity: input.capacity,
      beds,
    };
    setRooms((prev) => [next, ...prev]);
    showToast(`Added ${market.terminology.unitSingular} ${input.number}`);
  };

  const addMockResident: RoomvexaContextValue["addMockResident"] = (input) => {
    const next: MockResident = {
      id: `res-${Date.now()}`,
      name: input.name,
      email: `${input.name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      phone: input.phone,
      propertyId: input.propertyId,
      roomNumber: input.roomNumber,
      bedLabel: "Bed A",
      moveInDate: "2026-11-27",
      contractEnd: "2027-11-26",
      rentAmount: 1,
      paidAmount: 0,
      depositAmount: 2,
      status: "Pending",
      lastPaymentDate: "—",
    };
    setResidents((prev) => [next, ...prev]);
    showToast(`Onboarded ${input.name} (Mock)`);
  };

  const collectMockRent = (residentId: string) => {
    const target = residents.find((r) => r.id === residentId);
    if (!target) return;
    const due = Math.max(0, target.rentAmount - target.paidAmount);
    if (due <= 0) {
      showToast(`${target.name} has no pending balance`);
      return;
    }
    setResidents((prev) =>
      prev.map((r) =>
        r.id === residentId
          ? {
              ...r,
              paidAmount: r.rentAmount,
              status: "Active",
              lastPaymentDate: "2026-11-27",
            }
          : r
      )
    );
    setPayments((prev) => [
      {
        id: `pay-${Date.now()}`,
        receiptNo: `RV-2026-${Math.floor(1200 + Math.random() * 800)}`,
        residentId: target.id,
        residentName: target.name,
        propertyId: target.propertyId,
        amount: due,
        method: "UPI / Instant",
        date: "2026-11-27",
        status: "Paid",
      },
      ...prev,
    ]);
    showToast(`Collected ${formatMoney(due)} from ${target.name} (Mock)`);
  };

  const updateTicketStatus = (ticketId: string, status: MockTicket["status"]) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status } : t))
    );
    showToast(`Ticket updated to ${status}`);
  };

  const addMockTicket: RoomvexaContextValue["addMockTicket"] = (input) => {
    const next: MockTicket = {
      id: `tkt-${Date.now()}`,
      code: `${input.kind === "Complaint" ? "CMP" : "MNT"}-${Math.floor(500 + Math.random() * 400)}`,
      kind: input.kind,
      title: input.title,
      description: `${input.title} logged via Roomvexa UI prototype.`,
      propertyId: input.propertyId,
      roomNumber: input.roomNumber,
      residentName: "Vikram Rao",
      assignedStaff: "Ramesh Kumar",
      priority: input.priority,
      status: "Open",
      createdAt: "Just now",
    };
    setTickets((prev) => [next, ...prev]);
    showToast(`Created ${next.code}`);
  };

  const toggleWhatsAppRule = (ruleId: string) => {
    setWhatsappRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
    );
    showToast("WhatsApp automation rule updated (Mock)");
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast("All notifications marked read");
  };

  const toggleStaffPermission = (
    staffId: string,
    key: keyof MockStaff["permissions"]
  ) => {
    setStaffList((prev) =>
      prev.map((s) =>
        s.id === staffId
          ? { ...s, permissions: { ...s.permissions, [key]: !s.permissions[key] } }
          : s
      )
    );
    showToast("Permission updated (Visual Prototype)");
  };

  const addResidentRequest: RoomvexaContextValue["addResidentRequest"] = (
    input
  ) => {
    const next: ResidentRequestItem = {
      id: `rr-${Date.now()}`,
      code: `REQ-${Math.floor(310 + Math.random() * 600)}`,
      category: input.category,
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: "Submitted",
      attachmentName: input.attachmentName,
      createdAt: "2026-11-27",
    };
    setResidentRequests((prev) => [next, ...prev]);
    showToast(`Request ${next.code} submitted (Mock)`);
  };

  const advanceResidentRequestStatus = (id: string) => {
    const order: ResidentRequestItem["status"][] = [
      "Submitted",
      "Acknowledged",
      "In Progress",
      "Resolved",
    ];
    setResidentRequests((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const idx = order.indexOf(r.status);
        const nextStatus = order[Math.min(order.length - 1, idx + 1)];
        return { ...r, status: nextStatus };
      })
    );
    showToast("Request status updated (Mock)");
  };

  const toggleResidentNoticeRead = (id: string) => {
    setResidentNotices((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const updateResidentProfile: RoomvexaContextValue["updateResidentProfile"] =
    (input) => {
      setResidents((prev) =>
        prev.map((r, idx) =>
          idx === 2 ? { ...r, phone: input.phone, email: input.email } : r
        )
      );
      setResidentPrefs((prev) => ({
        ...prev,
        emergencyContactName: input.emergencyContactName,
        emergencyContactPhone: input.emergencyContactPhone,
      }));
      showToast("Profile updated (Mock)");
    };

  const toggleResidentPref: RoomvexaContextValue["toggleResidentPref"] = (
    key
  ) => {
    setResidentPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    showToast("Notification preference updated (Mock)");
  };

  return (
    <RoomvexaContext.Provider
      value={{
        marketCode,
        setMarketCode,
        market,
        mockRole,
        setMockRole,
        selectedPropertyId,
        setSelectedPropertyId,
        dateRange,
        setDateRange,
        properties,
        rooms,
        residents,
        payments,
        tickets,
        staffList,
        notifications,
        whatsappRules,
        whatsappLogs,
        toastMessage,
        showToast,
        clearToast,
        formatMoney,
        addMockProperty,
        addMockRoom,
        addMockResident,
        collectMockRent,
        updateTicketStatus,
        addMockTicket,
        toggleWhatsAppRule,
        markNotificationRead,
        markAllNotificationsRead,
        toggleStaffPermission,
        residentRequests,
        addResidentRequest,
        advanceResidentRequestStatus,
        residentNotices,
        toggleResidentNoticeRead,
        residentPrefs,
        updateResidentProfile,
        toggleResidentPref,
      }}
    >
      {children}
    </RoomvexaContext.Provider>
  );
}
