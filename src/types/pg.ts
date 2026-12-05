export type UserRole = "owner" | "staff" | "tenant";

export type PlanId = "basic" | "smart" | "ai_pro";

export type PropertyType = "Men's PG" | "Ladies PG" | "Co-living PG";
export type PropertyStatus = "Active" | "Maintenance" | "Inactive";

export interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state?: string;
  pinCode?: string;
  description?: string;
  type: PropertyType;
  totalFloors: number;
  status: PropertyStatus;
  managerName: string;
  managerPhone: string;
}

export type SharingType =
  | "Single"
  | "Double"
  | "Triple"
  | "Custom"
  | "2-Sharing"
  | "3-Sharing"
  | "4-Sharing";
export type RoomType = "AC" | "Non-AC";
export type RoomStatus = "Available" | "Full" | "Maintenance";

export interface Room {
  id: string;
  propertyId: string;
  roomNumber: string;
  building?: string;
  floor: number;
  roomType: RoomType;
  sharingType: SharingType;
  totalBeds: number;
  monthlyRentPerBed: number;
  facilities?: string[];
  status: RoomStatus;
}

export type BedStatus = "Vacant" | "Occupied" | "Reserved" | "Maintenance";

export interface Bed {
  id: string;
  bedCode?: string;
  propertyId: string;
  roomId: string;
  label: string; // Bed A, Bed B, Bed C...
  status: BedStatus;
  tenantId?: string;
  rent: number;
  moveInDate?: string;
}

export type TenantStatus =
  | "Active"
  | "Notice Period"
  | "Upcoming"
  | "Checkout Pending"
  | "Checked Out";
export type RentStatus = "Paid" | "Partial" | "Pending" | "Overdue";
export type TenantGender = "Male" | "Female" | "Other";
export type IdentityDocType =
  | "Aadhaar"
  | "PAN"
  | "Passport"
  | "Driving License"
  | "Voter ID";

export interface Tenant {
  id: string;
  tenantCode: string;
  fullName: string;
  profilePhoto?: string;
  gender?: TenantGender;
  dateOfBirth?: string;
  phone: string;
  alternatePhone?: string;
  email?: string;
  permanentAddress?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  emergencyContact: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  identityDocumentType?: IdentityDocType;
  identityDocumentNumber?: string;
  propertyId: string;
  roomId: string;
  bedId: string;
  joiningDate: string;
  checkInDate?: string;
  expectedCheckOutDate?: string;
  actualCheckOutDate?: string;
  checkoutReason?: string;
  checkoutRemarks?: string;
  monthlyRent: number;
  securityDeposit: number;
  dueDay: number; // e.g., 5th of every month
  status: TenantStatus;
  rentPaidThisMonth: number;
  notes?: string;
  checkoutDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type LeaseStatus = "Active" | "Notice Given" | "Ended";

export interface Lease {
  id: string;
  tenantId: string;
  propertyId: string;
  roomId: string;
  bedId: string;
  startDate: string;
  endDate?: string;
  monthlyRent: number;
  securityDeposit: number;
  dueDay: number;
  status: LeaseStatus;
}

export type PaymentMethod = "Cash" | "UPI" | "Bank Transfer" | "Other";

export type RentRecordStatus = "Paid" | "Partially Paid" | "Pending" | "Overdue";

export interface RentRecord {
  id: string;
  tenantId: string;
  propertyId: string;
  roomId: string;
  bedId: string;
  billingMonth: string; // YYYY-MM e.g. "2026-11"
  expectedAmount: number;
  paidAmount: number;
  dueDate: string; // YYYY-MM-DD
  status: RentRecordStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  receiptNo: string;
  rentRecordId?: string;
  tenantId: string;
  propertyId: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  monthFor: string;
  referenceNumber?: string;
  remainingBalance?: number;
  notes?: string;
}

export type ExpenseCategory =
  | "Electricity"
  | "Water"
  | "Internet"
  | "Wi-Fi"
  | "Food"
  | "Maintenance"
  | "Cleaning"
  | "Staff Salary"
  | "Rent"
  | "Repairs"
  | "Other";

export interface Expense {
  id: string;
  propertyId: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  paymentMode: PaymentMethod;
  vendorName?: string;
  notes: string;
  hasReceipt?: boolean;
}

export type ComplaintPriority = "Low" | "Medium" | "High" | "Urgent";
export type ComplaintStatus =
  | "Open"
  | "Pending"
  | "In Progress"
  | "Resolved"
  | "Closed";

export interface ComplaintTimelineEntry {
  timestamp: string;
  status: ComplaintStatus;
  note: string;
}

export interface Complaint {
  id: string;
  complaintCode: string;
  tenantId: string;
  propertyId: string;
  roomNumber: string;
  bedLabel: string;
  category: string;
  description: string;
  priority: ComplaintPriority;
  createdDate: string;
  assignedStaff?: string;
  status: ComplaintStatus;
  resolutionNotes?: string;
  repairCost?: number;
  timeline?: ComplaintTimelineEntry[];
}

export type MaintenanceStatus =
  | "Open"
  | "In Progress"
  | "Completed"
  | "Cancelled";

export interface MaintenanceRequest {
  id: string;
  requestCode: string;
  propertyId: string;
  roomId?: string;
  bedId?: string;
  tenantId?: string;
  category: string;
  description: string;
  priority: ComplaintPriority;
  assignedTo?: string;
  status: MaintenanceStatus;
  estimatedCost?: number;
  actualCost?: number;
  createdDate: string;
  completionDate?: string;
}

export type EnquiryStatus = "New" | "Contacted" | "Visit Scheduled" | "Booked" | "Lost";

export interface Enquiry {
  id: string;
  prospectName: string;
  mobile: string;
  budget: number;
  preferredPropertyId: string;
  roomType: string;
  moveInDate: string;
  followUpDate: string;
  status: EnquiryStatus;
  notes?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  phone: string;
  role: "Property Manager" | "Caretaker" | "Cook" | "Security" | "Housekeeping";
  assignedPropertyIds: string[];
  permissions: string[];
  active: boolean;
}

export type NoticeStatus = "Active" | "Archived";

export interface Notice {
  id: string;
  propertyId: string | "all";
  title: string;
  message: string;
  category?: string;
  targetTenants?: string;
  publishDate?: string;
  expiryDate?: string;
  status?: NoticeStatus;
  createdAt: string;
  createdBy: string;
}

export type DepositTxType = "Received" | "Deduction" | "Refund";

export interface DepositTransaction {
  id: string;
  tenantId: string;
  propertyId: string;
  type: DepositTxType;
  amount: number;
  date: string;
  method: PaymentMethod;
  description: string;
  notes?: string;
}

export interface SettlementDeduction {
  reason: string;
  amount: number;
}

export interface DepositSettlement {
  id: string;
  tenantId: string;
  propertyId: string;
  settlementDate: string;
  originalDeposit: number;
  outstandingRent: number;
  deductions: SettlementDeduction[];
  totalDeductions: number;
  refundableAmount: number;
  additionalPayable: number;
  refundPaidAmount: number;
  refundMethod: PaymentMethod;
  notes?: string;
}

export type NotificationCategory =
  | "Rent"
  | "Payments"
  | "Enquiries"
  | "Complaints"
  | "Checkout"
  | "System";

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  propertyId?: string;
  tenantId?: string;
}

export interface UsageMetrics {
  whatsappUsed: number;
  aiQueriesUsed: number;
  aiCreditsRemaining: number;
  resetDate: string;
  history: { month: string; whatsapp: number; aiQueries: number }[];
}

export type ChatbotMode = "help_bot" | "tenant_assistant" | "ai_business";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  mode: ChatbotMode;
  isDemo?: boolean;
}
