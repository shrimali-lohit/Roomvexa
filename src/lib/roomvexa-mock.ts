import type { GlobalMarketCode } from "@/types/roomvexa-global";

export interface MockProperty {
  id: string;
  name: string;
  city: string;
  address: string;
  postalCode: string;
  propertyType: string;
  totalRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  status: "Active" | "Attention";
}

export interface MockRoom {
  id: string;
  propertyId: string;
  number: string;
  floor: string;
  roomType: "Single Studio" | "Twin Share" | "Triple Share";
  capacity: number;
  beds: {
    id: string;
    label: string;
    status: "Occupied" | "Vacant" | "Reserved";
    residentName?: string;
    monthlyRate: number;
  }[];
}

export interface MockResident {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyId: string;
  roomNumber: string;
  bedLabel: string;
  moveInDate: string;
  contractEnd: string;
  rentAmount: number;
  paidAmount: number;
  depositAmount: number;
  status: "Active" | "Pending" | "Overdue";
  lastPaymentDate: string;
}

export interface MockPayment {
  id: string;
  receiptNo: string;
  residentId: string;
  residentName: string;
  propertyId: string;
  amount: number;
  method: "UPI / Instant" | "Bank Transfer" | "Card" | "Direct Debit";
  date: string;
  status: "Paid" | "Pending";
}

export interface MockTicket {
  id: string;
  code: string;
  kind: "Complaint" | "Maintenance";
  title: string;
  description: string;
  propertyId: string;
  roomNumber: string;
  residentName: string;
  assignedStaff: string;
  priority: "Low" | "Medium" | "High";
  status: "Open" | "In Progress" | "Resolved";
  createdAt: string;
}

export interface MockStaff {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Manager" | "Staff";
  assignedPropertyIds: string[];
  permissions: {
    manageResidents: boolean;
    collectRent: boolean;
    handleMaintenance: boolean;
    viewReports: boolean;
  };
  active: boolean;
}

export interface MockNotification {
  id: string;
  type:
    | "Rent Received"
    | "Rent Overdue"
    | "Maintenance Updated"
    | "New Resident"
    | "Complaint Created";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface MockWhatsAppRule {
  id: string;
  name: string;
  trigger: string;
  channel: string;
  enabled: boolean;
  sentCount: number;
}

export interface MockWhatsAppLog {
  id: string;
  recipient: string;
  template: string;
  status: "Delivered" | "Read" | "Scheduled";
  time: string;
}

export const MOCK_PROPERTIES_BY_MARKET: Record<GlobalMarketCode, MockProperty[]> = {
  IN: [
    {
      id: "rv-p1",
      name: "Roomvexa Koramangala Residency",
      city: "Bengaluru",
      address: "18th Main, 4th Block",
      postalCode: "560034",
      propertyType: "Co-living",
      totalRooms: 12,
      totalBeds: 28,
      occupiedBeds: 25,
      status: "Active",
    },
    {
      id: "rv-p2",
      name: "Indiranagar Executive PG",
      city: "Bengaluru",
      address: "100 Feet Road",
      postalCode: "560038",
      propertyType: "PG",
      totalRooms: 10,
      totalBeds: 20,
      occupiedBeds: 16,
      status: "Active",
    },
    {
      id: "rv-p3",
      name: "Bandra West Urban Hostel",
      city: "Mumbai",
      address: "Pali Hill",
      postalCode: "400050",
      propertyType: "Hostel",
      totalRooms: 8,
      totalBeds: 18,
      occupiedBeds: 13,
      status: "Attention",
    },
  ],
  UK: [
    {
      id: "rv-p1",
      name: "Camden Lock HMO House",
      city: "London",
      address: "42 Chalk Farm Rd",
      postalCode: "NW1 8AJ",
      propertyType: "HMO",
      totalRooms: 8,
      totalBeds: 10,
      occupiedBeds: 9,
      status: "Active",
    },
    {
      id: "rv-p2",
      name: "Didsbury Shared Villa",
      city: "Manchester",
      address: "19 Wilmslow Rd",
      postalCode: "M20 2RN",
      propertyType: "Shared House",
      totalRooms: 6,
      totalBeds: 8,
      occupiedBeds: 7,
      status: "Active",
    },
    {
      id: "rv-p3",
      name: "Clifton Co-Living Mews",
      city: "Bristol",
      address: "8 Whiteladies Rd",
      postalCode: "BS8 1PD",
      propertyType: "Co-living",
      totalRooms: 7,
      totalBeds: 9,
      occupiedBeds: 6,
      status: "Attention",
    },
  ],
  AU: [
    {
      id: "rv-p1",
      name: "Carlton Student Commons",
      city: "Melbourne",
      address: "120 Lygon St",
      postalCode: "3053",
      propertyType: "Student Accommodation",
      totalRooms: 14,
      totalBeds: 24,
      occupiedBeds: 21,
      status: "Active",
    },
    {
      id: "rv-p2",
      name: "Glebe Harbour Share House",
      city: "Sydney",
      address: "55 Glebe Point Rd",
      postalCode: "2037",
      propertyType: "Share House",
      totalRooms: 8,
      totalBeds: 12,
      occupiedBeds: 10,
      status: "Active",
    },
    {
      id: "rv-p3",
      name: "St Lucia Campus Lofts",
      city: "Brisbane",
      address: "30 Sir Fred Schonell Dr",
      postalCode: "4067",
      propertyType: "Co-living",
      totalRooms: 10,
      totalBeds: 16,
      occupiedBeds: 12,
      status: "Attention",
    },
  ],
  AE: [
    {
      id: "rv-p1",
      name: "Al Barsha Co-Living Suites",
      city: "Dubai",
      address: "Al Barsha 1",
      postalCode: "PO Box 41201",
      propertyType: "Shared Accommodation",
      totalRooms: 12,
      totalBeds: 24,
      occupiedBeds: 22,
      status: "Active",
    },
    {
      id: "rv-p2",
      name: "JLT Executive Staff Residence",
      city: "Dubai",
      address: "Cluster I, JLT",
      postalCode: "PO Box 88210",
      propertyType: "Staff Housing",
      totalRooms: 10,
      totalBeds: 20,
      occupiedBeds: 17,
      status: "Active",
    },
    {
      id: "rv-p3",
      name: "Al Reem Shared Quarters",
      city: "Abu Dhabi",
      address: "Al Reem Island",
      postalCode: "PO Box 33190",
      propertyType: "Co-living",
      totalRooms: 8,
      totalBeds: 16,
      occupiedBeds: 12,
      status: "Attention",
    },
  ],
};

export const MARKET_RENT_SCALE: Record<GlobalMarketCode, number> = {
  IN: 12000,
  UK: 850,
  AU: 340,
  AE: 2800,
};

export const INITIAL_MOCK_ROOMS: MockRoom[] = [
  {
    id: "rm-101",
    propertyId: "rv-p1",
    number: "101",
    floor: "1st Floor",
    roomType: "Twin Share",
    capacity: 2,
    beds: [
      { id: "b-1", label: "Bed A", status: "Occupied", residentName: "Aarav Mehta", monthlyRate: 1 },
      { id: "b-2", label: "Bed B", status: "Occupied", residentName: "Vikram Rao", monthlyRate: 1 },
    ],
  },
  {
    id: "rm-102",
    propertyId: "rv-p1",
    number: "102",
    floor: "1st Floor",
    roomType: "Twin Share",
    capacity: 2,
    beds: [
      { id: "b-3", label: "Bed A", status: "Occupied", residentName: "Priya Nair", monthlyRate: 1 },
      { id: "b-4", label: "Bed B", status: "Vacant", monthlyRate: 1 },
    ],
  },
  {
    id: "rm-201",
    propertyId: "rv-p2",
    number: "201",
    floor: "2nd Floor",
    roomType: "Single Studio",
    capacity: 1,
    beds: [
      { id: "b-5", label: "Unit 201", status: "Occupied", residentName: "Daniel Brooks", monthlyRate: 1.3 },
    ],
  },
  {
    id: "rm-202",
    propertyId: "rv-p2",
    number: "202",
    floor: "2nd Floor",
    roomType: "Triple Share",
    capacity: 3,
    beds: [
      { id: "b-6", label: "Bed A", status: "Occupied", residentName: "Chloe Tan", monthlyRate: 0.85 },
      { id: "b-7", label: "Bed B", status: "Reserved", residentName: "Omar Al-Mansoor", monthlyRate: 0.85 },
      { id: "b-8", label: "Bed C", status: "Vacant", monthlyRate: 0.85 },
    ],
  },
  {
    id: "rm-301",
    propertyId: "rv-p3",
    number: "301",
    floor: "3rd Floor",
    roomType: "Twin Share",
    capacity: 2,
    beds: [
      { id: "b-9", label: "Bed A", status: "Occupied", residentName: "Liam Murphy", monthlyRate: 1 },
      { id: "b-10", label: "Bed B", status: "Vacant", monthlyRate: 1 },
    ],
  },
];

export const INITIAL_MOCK_RESIDENTS: MockResident[] = [
  {
    id: "res-1",
    name: "Aarav Mehta",
    email: "aarav.mehta@example.com",
    phone: "98765 43210",
    propertyId: "rv-p1",
    roomNumber: "101",
    bedLabel: "Bed A",
    moveInDate: "2026-04-01",
    contractEnd: "2027-03-31",
    rentAmount: 1,
    paidAmount: 1,
    depositAmount: 2,
    status: "Active",
    lastPaymentDate: "2026-11-03",
  },
  {
    id: "res-2",
    name: "Vikram Rao",
    email: "vikram.rao@example.com",
    phone: "98111 22334",
    propertyId: "rv-p1",
    roomNumber: "101",
    bedLabel: "Bed B",
    moveInDate: "2026-05-15",
    contractEnd: "2027-05-14",
    rentAmount: 1,
    paidAmount: 0,
    depositAmount: 2,
    status: "Overdue",
    lastPaymentDate: "2026-10-05",
  },
  {
    id: "res-3",
    name: "Priya Nair",
    email: "priya.nair@example.com",
    phone: "99002 55110",
    propertyId: "rv-p1",
    roomNumber: "102",
    bedLabel: "Bed A",
    moveInDate: "2026-07-01",
    contractEnd: "2027-06-30",
    rentAmount: 1,
    paidAmount: 0.5,
    depositAmount: 2,
    status: "Pending",
    lastPaymentDate: "2026-11-04",
  },
  {
    id: "res-4",
    name: "Daniel Brooks",
    email: "daniel.brooks@example.com",
    phone: "7700 900123",
    propertyId: "rv-p2",
    roomNumber: "201",
    bedLabel: "Unit 201",
    moveInDate: "2026-02-01",
    contractEnd: "2027-01-31",
    rentAmount: 1.3,
    paidAmount: 1.3,
    depositAmount: 2.6,
    status: "Active",
    lastPaymentDate: "2026-11-01",
  },
  {
    id: "res-5",
    name: "Chloe Tan",
    email: "chloe.tan@example.com",
    phone: "412 345 678",
    propertyId: "rv-p2",
    roomNumber: "202",
    bedLabel: "Bed A",
    moveInDate: "2026-08-10",
    contractEnd: "2027-08-09",
    rentAmount: 0.85,
    paidAmount: 0,
    depositAmount: 1.7,
    status: "Overdue",
    lastPaymentDate: "2026-10-02",
  },
  {
    id: "res-6",
    name: "Liam Murphy",
    email: "liam.murphy@example.com",
    phone: "50 123 4567",
    propertyId: "rv-p3",
    roomNumber: "301",
    bedLabel: "Bed A",
    moveInDate: "2026-09-01",
    contractEnd: "2027-08-31",
    rentAmount: 1,
    paidAmount: 1,
    depositAmount: 2,
    status: "Active",
    lastPaymentDate: "2026-11-02",
  },
];

export const INITIAL_MOCK_PAYMENTS: MockPayment[] = [
  {
    id: "pay-1",
    receiptNo: "RV-2026-1101",
    residentId: "res-1",
    residentName: "Aarav Mehta",
    propertyId: "rv-p1",
    amount: 1,
    method: "UPI / Instant",
    date: "2026-11-03",
    status: "Paid",
  },
  {
    id: "pay-2",
    receiptNo: "RV-2026-1102",
    residentId: "res-4",
    residentName: "Daniel Brooks",
    propertyId: "rv-p2",
    amount: 1.3,
    method: "Direct Debit",
    date: "2026-11-01",
    status: "Paid",
  },
  {
    id: "pay-3",
    receiptNo: "RV-2026-1103",
    residentId: "res-3",
    residentName: "Priya Nair",
    propertyId: "rv-p1",
    amount: 0.5,
    method: "Card",
    date: "2026-11-04",
    status: "Paid",
  },
  {
    id: "pay-4",
    receiptNo: "RV-2026-1104",
    residentId: "res-6",
    residentName: "Liam Murphy",
    propertyId: "rv-p3",
    amount: 1,
    method: "Bank Transfer",
    date: "2026-11-02",
    status: "Paid",
  },
];

export const INITIAL_MOCK_TICKETS: MockTicket[] = [
  {
    id: "tkt-1",
    code: "MNT-401",
    kind: "Maintenance",
    title: "Hot water heater pressure drop",
    description: "Shower water pressure fluctuates during morning hours.",
    propertyId: "rv-p1",
    roomNumber: "101",
    residentName: "Vikram Rao",
    assignedStaff: "Ramesh Kumar",
    priority: "High",
    status: "Open",
    createdAt: "2h ago",
  },
  {
    id: "tkt-2",
    code: "CMP-204",
    kind: "Complaint",
    title: "Wi-Fi router drop on 2nd floor",
    description: "Intermittent disconnect near Room 202 after 9 PM.",
    propertyId: "rv-p2",
    roomNumber: "202",
    residentName: "Chloe Tan",
    assignedStaff: "Sarah Jenkins",
    priority: "Medium",
    status: "In Progress",
    createdAt: "1d ago",
  },
  {
    id: "tkt-3",
    code: "MNT-402",
    kind: "Maintenance",
    title: "Smart lock battery replacement",
    description: "Low battery beep on main entrance keypad.",
    propertyId: "rv-p3",
    roomNumber: "301",
    residentName: "Liam Murphy",
    assignedStaff: "Tariq Hassan",
    priority: "Low",
    status: "Resolved",
    createdAt: "3d ago",
  },
];

export const INITIAL_MOCK_STAFF: MockStaff[] = [
  {
    id: "stf-1",
    name: "Arjun Kapoor",
    email: "arjun@roomvexa.demo",
    role: "Owner",
    assignedPropertyIds: ["rv-p1", "rv-p2", "rv-p3"],
    permissions: {
      manageResidents: true,
      collectRent: true,
      handleMaintenance: true,
      viewReports: true,
    },
    active: true,
  },
  {
    id: "stf-2",
    name: "Sarah Jenkins",
    email: "sarah@roomvexa.demo",
    role: "Admin",
    assignedPropertyIds: ["rv-p1", "rv-p2", "rv-p3"],
    permissions: {
      manageResidents: true,
      collectRent: true,
      handleMaintenance: true,
      viewReports: true,
    },
    active: true,
  },
  {
    id: "stf-3",
    name: "Ramesh Kumar",
    email: "ramesh@roomvexa.demo",
    role: "Manager",
    assignedPropertyIds: ["rv-p1"],
    permissions: {
      manageResidents: true,
      collectRent: true,
      handleMaintenance: true,
      viewReports: false,
    },
    active: true,
  },
  {
    id: "stf-4",
    name: "Tariq Hassan",
    email: "tariq@roomvexa.demo",
    role: "Staff",
    assignedPropertyIds: ["rv-p3"],
    permissions: {
      manageResidents: false,
      collectRent: false,
      handleMaintenance: true,
      viewReports: false,
    },
    active: true,
  },
];

export const INITIAL_MOCK_NOTIFICATIONS: MockNotification[] = [
  {
    id: "ntf-1",
    type: "Rent Received",
    title: "Rent Payment Recorded",
    message: "Aarav Mehta paid full monthly rent via UPI / Instant.",
    timestamp: "35m ago",
    read: false,
  },
  {
    id: "ntf-2",
    type: "Rent Overdue",
    title: "Overdue Rent Alert",
    message: "Vikram Rao and Chloe Tan have overdue rent balances.",
    timestamp: "2h ago",
    read: false,
  },
  {
    id: "ntf-3",
    type: "Maintenance Updated",
    title: "Maintenance Assigned",
    message: "MNT-401 assigned to Ramesh Kumar (Priority: High).",
    timestamp: "4h ago",
    read: false,
  },
  {
    id: "ntf-4",
    type: "New Resident",
    title: "New Resident Onboarded",
    message: "Liam Murphy checked into Room 301 • Bed A.",
    timestamp: "1d ago",
    read: true,
  },
  {
    id: "ntf-5",
    type: "Complaint Created",
    title: "New Complaint Logged",
    message: "CMP-204 opened for 2nd floor Wi-Fi connectivity.",
    timestamp: "1d ago",
    read: true,
  },
];

export const INITIAL_WHATSAPP_RULES: MockWhatsAppRule[] = [
  {
    id: "wa-1",
    name: "Pre-Due Rent Reminder (3 Days Before)",
    trigger: "3 days before due date",
    channel: "WhatsApp Template",
    enabled: true,
    sentCount: 184,
  },
  {
    id: "wa-2",
    name: "Overdue Follow-Up",
    trigger: "2 days after due date",
    channel: "WhatsApp Template",
    enabled: true,
    sentCount: 62,
  },
  {
    id: "wa-3",
    name: "Payment Receipt Confirmation",
    trigger: "On rent collected",
    channel: "WhatsApp Instant",
    enabled: true,
    sentCount: 310,
  },
  {
    id: "wa-4",
    name: "Maintenance Status Update",
    trigger: "Ticket status changed",
    channel: "WhatsApp Template",
    enabled: false,
    sentCount: 41,
  },
];

export const INITIAL_WHATSAPP_LOGS: MockWhatsAppLog[] = [
  { id: "wl-1", recipient: "Aarav Mehta", template: "payment_receipt_v2", status: "Read", time: "Today, 10:15 AM" },
  { id: "wl-2", recipient: "Vikram Rao", template: "overdue_reminder_v1", status: "Delivered", time: "Today, 09:00 AM" },
  { id: "wl-3", recipient: "Priya Nair", template: "partial_balance_due", status: "Delivered", time: "Yesterday, 06:30 PM" },
  { id: "wl-4", recipient: "Chloe Tan", template: "overdue_reminder_v1", status: "Scheduled", time: "Tomorrow, 09:00 AM" },
];

export const OCCUPANCY_TREND_DATA = [
  { month: "Jun", occupancy: 78, collectedPct: 86 },
  { month: "Jul", occupancy: 82, collectedPct: 89 },
  { month: "Aug", occupancy: 85, collectedPct: 91 },
  { month: "Sep", occupancy: 83, collectedPct: 88 },
  { month: "Oct", occupancy: 88, collectedPct: 93 },
  { month: "Nov", occupancy: 86, collectedPct: 84 },
];
