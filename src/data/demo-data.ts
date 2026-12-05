import {
  Bed,
  Complaint,
  Enquiry,
  Expense,
  Notice,
  NotificationItem,
  Payment,
  Property,
  Room,
  StaffMember,
  Tenant,
  UsageMetrics,
} from "@/types/pg";

export const DEMO_PROPERTIES: Property[] = [
  {
    id: "prop-1",
    name: "Sri Sai Comforts PG",
    address: "14, 4th Cross, Koramangala 4th Block",
    city: "Bengaluru",
    state: "Karnataka",
    pinCode: "560034",
    description: "Executive men's PG near Sony World signal with 3-time homely meals & high-speed Wi-Fi.",
    type: "Men's PG",
    totalFloors: 3,
    status: "Active",
    managerName: "Ramesh Kumar",
    managerPhone: "+91 98450 11223",
  },
  {
    id: "prop-2",
    name: "Lakshmi Nivas Ladies PG",
    address: "Plot 42, Ayyappa Society, Madhapur",
    city: "Hyderabad",
    state: "Telangana",
    pinCode: "500081",
    description: "Secure ladies hostel with biometric entry, CCTV, and walkable access to Hitec City.",
    type: "Ladies PG",
    totalFloors: 3,
    status: "Active",
    managerName: "Padma Devi",
    managerPhone: "+91 98490 44556",
  },
  {
    id: "prop-3",
    name: "Green Park Co-Living",
    address: "88, Paud Road, Kothrud",
    city: "Pune",
    state: "Maharashtra",
    pinCode: "411038",
    description: "Modern co-living PG with single & sharing rooms, housekeeping, and power backup.",
    type: "Co-living PG",
    totalFloors: 2,
    status: "Active",
    managerName: "Suresh Patil",
    managerPhone: "+91 98220 77889",
  },
];

export const DEMO_ROOMS: Room[] = [
  // Property 1: 4 rooms (10 beds)
  { id: "room-101", propertyId: "prop-1", roomNumber: "101", floor: 1, roomType: "Non-AC", sharingType: "2-Sharing", totalBeds: 2, monthlyRentPerBed: 9500, status: "Full" },
  { id: "room-102", propertyId: "prop-1", roomNumber: "102", floor: 1, roomType: "AC", sharingType: "2-Sharing", totalBeds: 2, monthlyRentPerBed: 11500, status: "Full" },
  { id: "room-201", propertyId: "prop-1", roomNumber: "201", floor: 2, roomType: "Non-AC", sharingType: "3-Sharing", totalBeds: 3, monthlyRentPerBed: 8000, status: "Available" },
  { id: "room-301", propertyId: "prop-1", roomNumber: "301", floor: 3, roomType: "AC", sharingType: "3-Sharing", totalBeds: 3, monthlyRentPerBed: 9500, status: "Available" },

  // Property 2: 4 rooms (10 beds)
  { id: "room-2-101", propertyId: "prop-2", roomNumber: "101", floor: 1, roomType: "AC", sharingType: "2-Sharing", totalBeds: 2, monthlyRentPerBed: 10500, status: "Full" },
  { id: "room-2-102", propertyId: "prop-2", roomNumber: "102", floor: 1, roomType: "Non-AC", sharingType: "3-Sharing", totalBeds: 3, monthlyRentPerBed: 7800, status: "Full" },
  { id: "room-2-201", propertyId: "prop-2", roomNumber: "201", floor: 2, roomType: "AC", sharingType: "2-Sharing", totalBeds: 2, monthlyRentPerBed: 10500, status: "Available" },
  { id: "room-2-301", propertyId: "prop-2", roomNumber: "301", floor: 3, roomType: "Non-AC", sharingType: "3-Sharing", totalBeds: 3, monthlyRentPerBed: 7800, status: "Available" },

  // Property 3: 4 rooms (10 beds)
  { id: "room-3-101", propertyId: "prop-3", roomNumber: "101", floor: 1, roomType: "AC", sharingType: "Single", totalBeds: 1, monthlyRentPerBed: 15000, status: "Full" },
  { id: "room-3-102", propertyId: "prop-3", roomNumber: "102", floor: 1, roomType: "AC", sharingType: "3-Sharing", totalBeds: 3, monthlyRentPerBed: 9000, status: "Full" },
  { id: "room-3-201", propertyId: "prop-3", roomNumber: "201", floor: 2, roomType: "Non-AC", sharingType: "3-Sharing", totalBeds: 3, monthlyRentPerBed: 7500, status: "Available" },
  { id: "room-3-202", propertyId: "prop-3", roomNumber: "202", floor: 2, roomType: "AC", sharingType: "3-Sharing", totalBeds: 3, monthlyRentPerBed: 9000, status: "Available" },
];

export const DEMO_BEDS: Bed[] = [
  // Prop 1
  { id: "bed-1", propertyId: "prop-1", roomId: "room-101", label: "Bed A", status: "Occupied", tenantId: "ten-1", rent: 9500, moveInDate: "2025-08-01" },
  { id: "bed-2", propertyId: "prop-1", roomId: "room-101", label: "Bed B", status: "Occupied", tenantId: "ten-2", rent: 9500, moveInDate: "2025-09-10" },
  { id: "bed-3", propertyId: "prop-1", roomId: "room-102", label: "Bed A", status: "Occupied", tenantId: "ten-3", rent: 11500, moveInDate: "2025-06-05" },
  { id: "bed-4", propertyId: "prop-1", roomId: "room-102", label: "Bed B", status: "Occupied", tenantId: "ten-4", rent: 11500, moveInDate: "2025-11-01" },
  { id: "bed-5", propertyId: "prop-1", roomId: "room-201", label: "Bed A", status: "Occupied", tenantId: "ten-5", rent: 8000, moveInDate: "2025-07-15" },
  { id: "bed-6", propertyId: "prop-1", roomId: "room-201", label: "Bed B", status: "Occupied", tenantId: "ten-6", rent: 8000, moveInDate: "2026-01-10" },
  { id: "bed-7", propertyId: "prop-1", roomId: "room-201", label: "Bed C", status: "Vacant", rent: 8000 },
  { id: "bed-8", propertyId: "prop-1", roomId: "room-301", label: "Bed A", status: "Occupied", tenantId: "ten-7", rent: 9500, moveInDate: "2026-02-01" },
  { id: "bed-9", propertyId: "prop-1", roomId: "room-301", label: "Bed B", status: "Occupied", tenantId: "ten-8", rent: 9500, moveInDate: "2026-03-01" },
  { id: "bed-10", propertyId: "prop-1", roomId: "room-301", label: "Bed C", status: "Reserved", tenantId: "ten-23", rent: 9500 },

  // Prop 2
  { id: "bed-11", propertyId: "prop-2", roomId: "room-2-101", label: "Bed A", status: "Occupied", tenantId: "ten-9", rent: 10500, moveInDate: "2025-05-12" },
  { id: "bed-12", propertyId: "prop-2", roomId: "room-2-101", label: "Bed B", status: "Occupied", tenantId: "ten-10", rent: 10500, moveInDate: "2025-10-01" },
  { id: "bed-13", propertyId: "prop-2", roomId: "room-2-102", label: "Bed A", status: "Occupied", tenantId: "ten-11", rent: 7800, moveInDate: "2025-12-01" },
  { id: "bed-14", propertyId: "prop-2", roomId: "room-2-102", label: "Bed B", status: "Occupied", tenantId: "ten-12", rent: 7800, moveInDate: "2026-01-05" },
  { id: "bed-15", propertyId: "prop-2", roomId: "room-2-102", label: "Bed C", status: "Occupied", tenantId: "ten-13", rent: 7800, moveInDate: "2026-04-01" },
  { id: "bed-16", propertyId: "prop-2", roomId: "room-2-201", label: "Bed A", status: "Occupied", tenantId: "ten-14", rent: 10500, moveInDate: "2026-05-10" },
  { id: "bed-17", propertyId: "prop-2", roomId: "room-2-201", label: "Bed B", status: "Vacant", rent: 10500 },
  { id: "bed-18", propertyId: "prop-2", roomId: "room-2-301", label: "Bed A", status: "Occupied", tenantId: "ten-15", rent: 7800, moveInDate: "2026-06-01" },
  { id: "bed-19", propertyId: "prop-2", roomId: "room-2-301", label: "Bed B", status: "Vacant", rent: 7800 },
  { id: "bed-20", propertyId: "prop-2", roomId: "room-2-301", label: "Bed C", status: "Vacant", rent: 7800 },

  // Prop 3
  { id: "bed-21", propertyId: "prop-3", roomId: "room-3-101", label: "Bed A", status: "Occupied", tenantId: "ten-16", rent: 15000, moveInDate: "2025-04-01" },
  { id: "bed-22", propertyId: "prop-3", roomId: "room-3-102", label: "Bed A", status: "Occupied", tenantId: "ten-17", rent: 9000, moveInDate: "2025-11-15" },
  { id: "bed-23", propertyId: "prop-3", roomId: "room-3-102", label: "Bed B", status: "Occupied", tenantId: "ten-18", rent: 9000, moveInDate: "2026-02-10" },
  { id: "bed-24", propertyId: "prop-3", roomId: "room-3-102", label: "Bed C", status: "Occupied", tenantId: "ten-19", rent: 9000, moveInDate: "2026-03-20" },
  { id: "bed-25", propertyId: "prop-3", roomId: "room-3-201", label: "Bed A", status: "Occupied", tenantId: "ten-20", rent: 7500, moveInDate: "2026-07-01" },
  { id: "bed-26", propertyId: "prop-3", roomId: "room-3-201", label: "Bed B", status: "Occupied", tenantId: "ten-21", rent: 7500, moveInDate: "2026-08-05" },
  { id: "bed-27", propertyId: "prop-3", roomId: "room-3-201", label: "Bed C", status: "Vacant", rent: 7500 },
  { id: "bed-28", propertyId: "prop-3", roomId: "room-3-202", label: "Bed A", status: "Occupied", tenantId: "ten-22", rent: 9000, moveInDate: "2026-09-01" },
  { id: "bed-29", propertyId: "prop-3", roomId: "room-3-202", label: "Bed B", status: "Vacant", rent: 9000 },
  { id: "bed-30", propertyId: "prop-3", roomId: "room-3-202", label: "Bed C", status: "Vacant", rent: 9000 },
];

export const DEMO_TENANTS: Tenant[] = [
  // Property 1
  { id: "ten-1", tenantCode: "PG-1001", fullName: "Aarav Sharma", phone: "+91 98765 43210", emergencyContact: "+91 98765 00001", propertyId: "prop-1", roomId: "room-101", bedId: "bed-1", joiningDate: "2025-08-01", monthlyRent: 9500, securityDeposit: 19000, dueDay: 5, status: "Active", rentPaidThisMonth: 9500, notes: "Works at Flipkart, Koramangala" },
  { id: "ten-2", tenantCode: "PG-1002", fullName: "Vikram Nair", phone: "+91 98111 22334", emergencyContact: "+91 98111 00002", propertyId: "prop-1", roomId: "room-101", bedId: "bed-2", joiningDate: "2025-09-10", monthlyRent: 9500, securityDeposit: 19000, dueDay: 5, status: "Active", rentPaidThisMonth: 0, notes: "Requested reminder on 10th" },
  { id: "ten-3", tenantCode: "PG-1003", fullName: "Karthik Reddy", phone: "+91 97000 11223", emergencyContact: "+91 97000 00003", propertyId: "prop-1", roomId: "room-102", bedId: "bed-3", joiningDate: "2025-06-05", monthlyRent: 11500, securityDeposit: 23000, dueDay: 5, status: "Active", rentPaidThisMonth: 11500 },
  { id: "ten-4", tenantCode: "PG-1004", fullName: "Rohan Deshmukh", phone: "+91 99220 33445", emergencyContact: "+91 99220 00004", propertyId: "prop-1", roomId: "room-102", bedId: "bed-4", joiningDate: "2025-11-01", monthlyRent: 11500, securityDeposit: 23000, dueDay: 5, status: "Checkout Pending", rentPaidThisMonth: 6000, checkoutDate: "2026-11-30", notes: "Moving to Whitefield" },
  { id: "ten-5", tenantCode: "PG-1005", fullName: "Siddharth Verma", phone: "+91 98330 55667", emergencyContact: "+91 98330 00005", propertyId: "prop-1", roomId: "room-201", bedId: "bed-5", joiningDate: "2025-07-15", monthlyRent: 8000, securityDeposit: 16000, dueDay: 5, status: "Active", rentPaidThisMonth: 8000 },
  { id: "ten-6", tenantCode: "PG-1006", fullName: "Manish Tiwari", phone: "+91 96500 77889", emergencyContact: "+91 96500 00006", propertyId: "prop-1", roomId: "room-201", bedId: "bed-6", joiningDate: "2026-01-10", monthlyRent: 8000, securityDeposit: 16000, dueDay: 28, status: "Active", rentPaidThisMonth: 0 },
  { id: "ten-7", tenantCode: "PG-1007", fullName: "Pranav Kulkarni", phone: "+91 98230 99001", emergencyContact: "+91 98230 00007", propertyId: "prop-1", roomId: "room-301", bedId: "bed-8", joiningDate: "2026-02-01", monthlyRent: 9500, securityDeposit: 19000, dueDay: 5, status: "Active", rentPaidThisMonth: 9500 },
  { id: "ten-8", tenantCode: "PG-1008", fullName: "Deepak Yadav", phone: "+91 95400 11220", emergencyContact: "+91 95400 00008", propertyId: "prop-1", roomId: "room-301", bedId: "bed-9", joiningDate: "2026-03-01", monthlyRent: 9500, securityDeposit: 19000, dueDay: 5, status: "Active", rentPaidThisMonth: 0 },

  // Property 2
  { id: "ten-9", tenantCode: "PG-2001", fullName: "Ananya Iyer", phone: "+91 98491 22334", emergencyContact: "+91 98491 00009", propertyId: "prop-2", roomId: "room-2-101", bedId: "bed-11", joiningDate: "2025-05-12", monthlyRent: 10500, securityDeposit: 21000, dueDay: 5, status: "Active", rentPaidThisMonth: 10500 },
  { id: "ten-10", tenantCode: "PG-2002", fullName: "Priya Menon", phone: "+91 98492 33445", emergencyContact: "+91 98492 00010", propertyId: "prop-2", roomId: "room-2-101", bedId: "bed-12", joiningDate: "2025-10-01", monthlyRent: 10500, securityDeposit: 21000, dueDay: 5, status: "Active", rentPaidThisMonth: 10500 },
  { id: "ten-11", tenantCode: "PG-2003", fullName: "Sneha Gupta", phone: "+91 99890 44556", emergencyContact: "+91 99890 00011", propertyId: "prop-2", roomId: "room-2-102", bedId: "bed-13", joiningDate: "2025-12-01", monthlyRent: 7800, securityDeposit: 15600, dueDay: 5, status: "Checkout Pending", rentPaidThisMonth: 0, checkoutDate: "2026-12-05", notes: "Relocating to Pune" },
  { id: "ten-12", tenantCode: "PG-2004", fullName: "Divya Krishnan", phone: "+91 98660 55667", emergencyContact: "+91 98660 00012", propertyId: "prop-2", roomId: "room-2-102", bedId: "bed-14", joiningDate: "2026-01-05", monthlyRent: 7800, securityDeposit: 15600, dueDay: 5, status: "Active", rentPaidThisMonth: 7800 },
  { id: "ten-13", tenantCode: "PG-2005", fullName: "Meera Joshi", phone: "+91 97010 66778", emergencyContact: "+91 97010 00013", propertyId: "prop-2", roomId: "room-2-102", bedId: "bed-15", joiningDate: "2026-04-01", monthlyRent: 7800, securityDeposit: 15600, dueDay: 28, status: "Active", rentPaidThisMonth: 0 },
  { id: "ten-14", tenantCode: "PG-2006", fullName: "Kavya Rao", phone: "+91 98850 77889", emergencyContact: "+91 98850 00014", propertyId: "prop-2", roomId: "room-2-201", bedId: "bed-16", joiningDate: "2026-05-10", monthlyRent: 10500, securityDeposit: 21000, dueDay: 5, status: "Active", rentPaidThisMonth: 5000 },
  { id: "ten-15", tenantCode: "PG-2007", fullName: "Pooja Choudhary", phone: "+91 99480 88990", emergencyContact: "+91 99480 00015", propertyId: "prop-2", roomId: "room-2-301", bedId: "bed-18", joiningDate: "2026-06-01", monthlyRent: 7800, securityDeposit: 15600, dueDay: 5, status: "Active", rentPaidThisMonth: 7800 },

  // Property 3
  { id: "ten-16", tenantCode: "PG-3001", fullName: "Aditya Kulkarni", phone: "+91 98221 11223", emergencyContact: "+91 98221 00016", propertyId: "prop-3", roomId: "room-3-101", bedId: "bed-21", joiningDate: "2025-04-01", monthlyRent: 15000, securityDeposit: 30000, dueDay: 5, status: "Active", rentPaidThisMonth: 15000 },
  { id: "ten-17", tenantCode: "PG-3002", fullName: "Neha Gokhale", phone: "+91 98222 22334", emergencyContact: "+91 98222 00017", propertyId: "prop-3", roomId: "room-3-102", bedId: "bed-22", joiningDate: "2025-11-15", monthlyRent: 9000, securityDeposit: 18000, dueDay: 5, status: "Active", rentPaidThisMonth: 9000 },
  { id: "ten-18", tenantCode: "PG-3003", fullName: "Saurabh Joshi", phone: "+91 98223 33445", emergencyContact: "+91 98223 00018", propertyId: "prop-3", roomId: "room-3-102", bedId: "bed-23", joiningDate: "2026-02-10", monthlyRent: 9000, securityDeposit: 18000, dueDay: 5, status: "Active", rentPaidThisMonth: 0 },
  { id: "ten-19", tenantCode: "PG-3004", fullName: "Rutuja Pawar", phone: "+91 98224 44556", emergencyContact: "+91 98224 00019", propertyId: "prop-3", roomId: "room-3-102", bedId: "bed-24", joiningDate: "2026-03-20", monthlyRent: 9000, securityDeposit: 18000, dueDay: 5, status: "Active", rentPaidThisMonth: 9000 },
  { id: "ten-20", tenantCode: "PG-3005", fullName: "Harsh Vardhan", phone: "+91 98225 55667", emergencyContact: "+91 98225 00020", propertyId: "prop-3", roomId: "room-3-201", bedId: "bed-25", joiningDate: "2026-07-01", monthlyRent: 7500, securityDeposit: 15000, dueDay: 5, status: "Checkout Pending", rentPaidThisMonth: 7500, checkoutDate: "2026-12-02" },
  { id: "ten-21", tenantCode: "PG-3006", fullName: "Nikhil Bhosale", phone: "+91 98226 66778", emergencyContact: "+91 98226 00021", propertyId: "prop-3", roomId: "room-3-201", bedId: "bed-26", joiningDate: "2026-08-05", monthlyRent: 7500, securityDeposit: 15000, dueDay: 28, status: "Active", rentPaidThisMonth: 0 },
  { id: "ten-22", tenantCode: "PG-3007", fullName: "Tanvi Shah", phone: "+91 98227 77889", emergencyContact: "+91 98227 00022", propertyId: "prop-3", roomId: "room-3-202", bedId: "bed-28", joiningDate: "2026-09-01", monthlyRent: 9000, securityDeposit: 18000, dueDay: 5, status: "Active", rentPaidThisMonth: 9000 },

  // Upcoming & Checked Out (Preserved history)
  { id: "ten-23", tenantCode: "PG-1009", fullName: "Arjun Malhotra", phone: "+91 98100 12345", emergencyContact: "+91 98100 00023", propertyId: "prop-1", roomId: "room-301", bedId: "bed-10", joiningDate: "2026-12-01", monthlyRent: 9500, securityDeposit: 19000, dueDay: 1, status: "Upcoming", rentPaidThisMonth: 0, notes: "Token advance received" },
  { id: "ten-24", tenantCode: "PG-1000", fullName: "Kiran Hegde", phone: "+91 98455 98765", emergencyContact: "+91 98455 00024", propertyId: "prop-1", roomId: "room-101", bedId: "bed-1", joiningDate: "2024-10-01", monthlyRent: 9000, securityDeposit: 18000, dueDay: 5, status: "Checked Out", rentPaidThisMonth: 0, checkoutDate: "2026-10-31", notes: "Settled full deposit" },
];

export const DEMO_PAYMENTS: Payment[] = [
  { id: "pay-1", receiptNo: "RCP-2026-1101", tenantId: "ten-1", propertyId: "prop-1", amount: 9500, date: "2026-11-03", method: "UPI", monthFor: "Nov 2026", notes: "GPay" },
  { id: "pay-2", receiptNo: "RCP-2026-1102", tenantId: "ten-3", propertyId: "prop-1", amount: 11500, date: "2026-11-04", method: "Bank Transfer", monthFor: "Nov 2026" },
  { id: "pay-3", receiptNo: "RCP-2026-1103", tenantId: "ten-4", propertyId: "prop-1", amount: 6000, date: "2026-11-08", method: "UPI", monthFor: "Nov 2026", notes: "Partial payment, balance at checkout" },
  { id: "pay-4", receiptNo: "RCP-2026-1104", tenantId: "ten-5", propertyId: "prop-1", amount: 8000, date: "2026-11-05", method: "Cash", monthFor: "Nov 2026" },
  { id: "pay-5", receiptNo: "RCP-2026-1105", tenantId: "ten-7", propertyId: "prop-1", amount: 9500, date: "2026-11-02", method: "UPI", monthFor: "Nov 2026" },
  { id: "pay-6", receiptNo: "RCP-2026-1106", tenantId: "ten-9", propertyId: "prop-2", amount: 10500, date: "2026-11-04", method: "UPI", monthFor: "Nov 2026" },
  { id: "pay-7", receiptNo: "RCP-2026-1107", tenantId: "ten-10", propertyId: "prop-2", amount: 10500, date: "2026-11-05", method: "Bank Transfer", monthFor: "Nov 2026" },
  { id: "pay-8", receiptNo: "RCP-2026-1108", tenantId: "ten-12", propertyId: "prop-2", amount: 7800, date: "2026-11-05", method: "UPI", monthFor: "Nov 2026" },
  { id: "pay-9", receiptNo: "RCP-2026-1109", tenantId: "ten-14", propertyId: "prop-2", amount: 5000, date: "2026-11-10", method: "UPI", monthFor: "Nov 2026", notes: "Part payment" },
  { id: "pay-10", receiptNo: "RCP-2026-1110", tenantId: "ten-15", propertyId: "prop-2", amount: 7800, date: "2026-11-03", method: "Cash", monthFor: "Nov 2026" },
  { id: "pay-11", receiptNo: "RCP-2026-1111", tenantId: "ten-16", propertyId: "prop-3", amount: 15000, date: "2026-11-02", method: "Bank Transfer", monthFor: "Nov 2026" },
  { id: "pay-12", receiptNo: "RCP-2026-1112", tenantId: "ten-17", propertyId: "prop-3", amount: 9000, date: "2026-11-04", method: "UPI", monthFor: "Nov 2026" },
  { id: "pay-13", receiptNo: "RCP-2026-1113", tenantId: "ten-19", propertyId: "prop-3", amount: 9000, date: "2026-11-05", method: "UPI", monthFor: "Nov 2026" },
  { id: "pay-14", receiptNo: "RCP-2026-1114", tenantId: "ten-20", propertyId: "prop-3", amount: 7500, date: "2026-11-05", method: "UPI", monthFor: "Nov 2026" },
  { id: "pay-15", receiptNo: "RCP-2026-1115", tenantId: "ten-22", propertyId: "prop-3", amount: 9000, date: "2026-11-06", method: "UPI", monthFor: "Nov 2026" },
];

export const DEMO_EXPENSES: Expense[] = [
  { id: "exp-1", propertyId: "prop-1", category: "Electricity", amount: 12400, date: "2026-11-07", paymentMode: "UPI", notes: "BESCOM monthly bill", hasReceipt: true },
  { id: "exp-2", propertyId: "prop-1", category: "Food", amount: 18500, date: "2026-11-10", paymentMode: "Bank Transfer", notes: "Groceries & LPG cylinders", hasReceipt: true },
  { id: "exp-3", propertyId: "prop-1", category: "Staff Salary", amount: 16000, date: "2026-11-01", paymentMode: "Bank Transfer", notes: "Caretaker & cook salary" },
  { id: "exp-4", propertyId: "prop-2", category: "Electricity", amount: 10200, date: "2026-11-08", paymentMode: "UPI", notes: "TSSPDCL bill" },
  { id: "exp-5", propertyId: "prop-2", category: "Food", amount: 16200, date: "2026-11-12", paymentMode: "UPI", notes: "Ration & vegetables" },
  { id: "exp-6", propertyId: "prop-2", category: "Wi-Fi", amount: 2400, date: "2026-11-05", paymentMode: "UPI", notes: "ACT Fibernet 300Mbps" },
  { id: "exp-7", propertyId: "prop-3", category: "Staff Salary", amount: 14000, date: "2026-11-01", paymentMode: "Bank Transfer", notes: "Manager & housekeeping" },
  { id: "exp-8", propertyId: "prop-3", category: "Repairs", amount: 3200, date: "2026-11-15", paymentMode: "Cash", notes: "Geyser thermostat replacement", hasReceipt: true },
  { id: "exp-9", propertyId: "prop-3", category: "Cleaning", amount: 3500, date: "2026-11-14", paymentMode: "UPI", notes: "Deep cleaning supplies" },
];

export const DEMO_COMPLAINTS: Complaint[] = [
  { id: "cmp-1", complaintCode: "CMP-401", tenantId: "ten-2", propertyId: "prop-1", roomNumber: "101", bedLabel: "Bed B", category: "Wi-Fi", description: "Wi-Fi speed drops frequently on 1st floor after 8 PM.", priority: "High", createdDate: "2026-11-22", assignedStaff: "Ramesh Kumar", status: "In Progress" },
  { id: "cmp-2", complaintCode: "CMP-402", tenantId: "ten-11", propertyId: "prop-2", roomNumber: "102", bedLabel: "Bed A", category: "Plumbing", description: "Bathroom tap leaking continuously.", priority: "Medium", createdDate: "2026-11-24", assignedStaff: "Padma Devi", status: "Pending" },
  { id: "cmp-3", complaintCode: "CMP-403", tenantId: "ten-18", propertyId: "prop-3", roomNumber: "102", bedLabel: "Bed B", category: "Electrical", description: "Study lamp socket not working.", priority: "Low", createdDate: "2026-11-20", assignedStaff: "Suresh Patil", status: "Resolved", resolutionNotes: "Replaced 6A modular socket.", repairCost: 350 },
  { id: "cmp-4", complaintCode: "CMP-404", tenantId: "ten-6", propertyId: "prop-1", roomNumber: "201", bedLabel: "Bed B", category: "Housekeeping", description: "Room sweeping missed yesterday.", priority: "Low", createdDate: "2026-11-25", status: "Pending" },
];

export const DEMO_ENQUIRIES: Enquiry[] = [
  { id: "enq-1", prospectName: "Rahul Bose", mobile: "+91 98301 55443", budget: 9500, preferredPropertyId: "prop-1", roomType: "2-Sharing Non-AC", moveInDate: "2026-12-01", followUpDate: "2026-11-27", status: "Visit Scheduled", notes: "Visiting at 5 PM tomorrow" },
  { id: "enq-2", prospectName: "Shruti Nair", mobile: "+91 98499 77665", budget: 10500, preferredPropertyId: "prop-2", roomType: "2-Sharing AC", moveInDate: "2026-12-05", followUpDate: "2026-11-28", status: "Contacted", notes: "Works in Hitec City" },
  { id: "enq-3", prospectName: "Omkar Jadhav", mobile: "+91 98229 11002", budget: 8000, preferredPropertyId: "prop-3", roomType: "3-Sharing Non-AC", moveInDate: "2026-12-01", followUpDate: "2026-11-26", status: "New" },
];

export const DEMO_STAFF: StaffMember[] = [
  { id: "stf-1", name: "Ramesh Kumar", phone: "+91 98450 11223", role: "Property Manager", assignedPropertyIds: ["prop-1"], permissions: ["collect_rent", "manage_complaints", "manage_enquiries"], active: true },
  { id: "stf-2", name: "Padma Devi", phone: "+91 98490 44556", role: "Property Manager", assignedPropertyIds: ["prop-2"], permissions: ["collect_rent", "manage_complaints", "add_expense"], active: true },
  { id: "stf-3", name: "Suresh Patil", phone: "+91 98220 77889", role: "Caretaker", assignedPropertyIds: ["prop-3"], permissions: ["manage_complaints"], active: true },
];

export const DEMO_NOTICES: Notice[] = [
  { id: "not-1", propertyId: "all", title: "Rent Due Reminder", message: "Kindly pay monthly PG rent on or before the 5th via UPI or Cash to avoid late fee.", createdAt: "2026-11-01", createdBy: "Owner" },
  { id: "not-2", propertyId: "prop-1", title: "Water Tank Cleaning", message: "Overhead tank cleaning scheduled on Sunday 10 AM – 12 PM. Please store water in advance.", createdAt: "2026-11-23", createdBy: "Ramesh Kumar" },
];

export const DEMO_NOTIFICATIONS: NotificationItem[] = [
  { id: "n-1", category: "Rent", title: "4 Tenants Overdue", description: "Vikram Nair, Deepak Yadav, Sneha Gupta & Saurabh Joshi have overdue November rent.", timestamp: "2h ago", read: false },
  { id: "n-2", category: "Complaints", title: "New Plumbing Complaint", description: "Sneha Gupta (Lakshmi Nivas, Room 102) reported a leaking bathroom tap.", timestamp: "5h ago", read: false, propertyId: "prop-2", tenantId: "ten-11" },
  { id: "n-3", category: "Checkout", title: "Upcoming Checkout", description: "Rohan Deshmukh (Sri Sai Comforts, Room 102) scheduled checkout on 30 Nov.", timestamp: "1d ago", read: false, propertyId: "prop-1", tenantId: "ten-4" },
  { id: "n-4", category: "Enquiries", title: "Visit Scheduled", description: "Rahul Bose scheduled a property visit at Sri Sai Comforts for tomorrow.", timestamp: "1d ago", read: true, propertyId: "prop-1" },
  { id: "n-5", category: "Payments", title: "Payment Recorded", description: "Received ₹9,000 from Tanvi Shah via UPI.", timestamp: "3d ago", read: true, propertyId: "prop-3", tenantId: "ten-22" },
];

export const DEMO_USAGE_METRICS: UsageMetrics = {
  whatsappUsed: 142,
  aiQueriesUsed: 38,
  aiCreditsRemaining: 462,
  resetDate: "2026-12-01",
  history: [
    { month: "Jul", whatsapp: 110, aiQueries: 18 },
    { month: "Aug", whatsapp: 145, aiQueries: 24 },
    { month: "Sep", whatsapp: 168, aiQueries: 31 },
    { month: "Oct", whatsapp: 190, aiQueries: 42 },
    { month: "Nov", whatsapp: 142, aiQueries: 38 },
  ],
};

export const MONTHLY_FINANCIAL_SERIES = [
  { month: "Jun", expected: 185000, collected: 172000, expenses: 88000 },
  { month: "Jul", expected: 192000, collected: 184000, expenses: 91000 },
  { month: "Aug", expected: 198000, collected: 189000, expenses: 94000 },
  { month: "Sep", expected: 204000, collected: 195000, expenses: 89500 },
  { month: "Oct", expected: 209000, collected: 199500, expenses: 95200 },
];
