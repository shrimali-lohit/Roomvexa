import {
  DEMO_BEDS,
  DEMO_COMPLAINTS,
  DEMO_ENQUIRIES,
  DEMO_EXPENSES,
  DEMO_NOTICES,
  DEMO_NOTIFICATIONS,
  DEMO_PAYMENTS,
  DEMO_PROPERTIES,
  DEMO_ROOMS,
  DEMO_STAFF,
  DEMO_TENANTS,
  DEMO_USAGE_METRICS,
} from "@/data/demo-data";
import {
  Bed,
  Complaint,
  DepositSettlement,
  DepositTransaction,
  Enquiry,
  Expense,
  Lease,
  MaintenanceRequest,
  Notice,
  NotificationItem,
  Payment,
  PlanId,
  Property,
  RentRecord,
  RentRecordStatus,
  Room,
  StaffMember,
  Tenant,
  UsageMetrics,
  UserRole,
} from "@/types/pg";

export const PG_STORAGE_KEY = "pg_manager_local_state";
export const PG_SCHEMA_VERSION = 1;

export interface PGDataState {
  schemaVersion: number;
  role: UserRole;
  demoTenantId: string;
  demoStaffId: string;
  planId: PlanId;
  selectedPropertyId: string | "all";
  properties: Property[];
  rooms: Room[];
  beds: Bed[];
  tenants: Tenant[];
  leases: Lease[];
  rentRecords: RentRecord[];
  payments: Payment[];
  expenses: Expense[];
  complaints: Complaint[];
  maintenanceRequests: MaintenanceRequest[];
  enquiries: Enquiry[];
  staff: StaffMember[];
  notices: Notice[];
  depositTransactions: DepositTransaction[];
  depositSettlements: DepositSettlement[];
  notifications: NotificationItem[];
  usage: UsageMetrics;
}

function buildInitialLeases(tenants: Tenant[]): Lease[] {
  return tenants.map((t) => ({
    id: `lease-${t.id}`,
    tenantId: t.id,
    propertyId: t.propertyId,
    roomId: t.roomId,
    bedId: t.bedId,
    startDate: t.joiningDate,
    endDate: t.checkoutDate,
    monthlyRent: t.monthlyRent,
    securityDeposit: t.securityDeposit,
    dueDay: t.dueDay,
    status:
      t.status === "Checked Out"
        ? "Ended"
        : t.status === "Checkout Pending"
        ? "Notice Given"
        : "Active",
  }));
}

export function computeRentRecordStatus(params: {
  expectedAmount: number;
  paidAmount: number;
  dueDate: string;
  referenceDate?: string;
}): RentRecordStatus {
  const { expectedAmount, paidAmount, dueDate, referenceDate = "2026-11-26" } =
    params;
  if (paidAmount >= expectedAmount) return "Paid";
  if (paidAmount > 0) return "Partially Paid";
  if (referenceDate > dueDate) return "Overdue";
  return "Pending";
}

export function buildInitialRentRecords(tenants: Tenant[]): RentRecord[] {
  const billingMonth = "2026-11";
  const nowIso = "2026-11-01T00:00:00.000Z";
  return tenants
    .filter(
      (t) =>
        t.status === "Active" ||
        t.status === "Notice Period" ||
        t.status === "Checkout Pending"
    )
    .map((t) => {
      const dd = String(Math.min(28, Math.max(1, t.dueDay))).padStart(2, "0");
      const dueDate = `${billingMonth}-${dd}`;
      return {
        id: `rent-${t.id}-${billingMonth}`,
        tenantId: t.id,
        propertyId: t.propertyId,
        roomId: t.roomId,
        bedId: t.bedId,
        billingMonth,
        expectedAmount: t.monthlyRent,
        paidAmount: t.rentPaidThisMonth,
        dueDate,
        status: computeRentRecordStatus({
          expectedAmount: t.monthlyRent,
          paidAmount: t.rentPaidThisMonth,
          dueDate,
        }),
        createdAt: nowIso,
        updatedAt: nowIso,
      };
    });
}

export function buildInitialMaintenanceRequests(): MaintenanceRequest[] {
  return [
    {
      id: "mnt-1",
      requestCode: "MNT-201",
      propertyId: "prop-1",
      roomId: "room-101",
      bedId: "bed-2",
      tenantId: "ten-2",
      category: "Electrical",
      description: "Ceiling fan regulator making humming noise in Room 101.",
      priority: "Medium",
      assignedTo: "Ramesh Kumar",
      status: "In Progress",
      estimatedCost: 450,
      createdDate: "2026-11-23",
    },
    {
      id: "mnt-2",
      requestCode: "MNT-202",
      propertyId: "prop-2",
      roomId: "room-2-102",
      category: "Plumbing",
      description: "Replace washbasin angle valve in 1st floor common bath.",
      priority: "High",
      assignedTo: "Padma Devi",
      status: "Open",
      estimatedCost: 800,
      createdDate: "2026-11-25",
    },
  ];
}

export function buildInitialDepositTransactions(
  tenants: Tenant[]
): DepositTransaction[] {
  return tenants
    .filter((t) => t.status !== "Checked Out" && t.securityDeposit > 0)
    .map((t) => ({
      id: `dep-${t.id}`,
      tenantId: t.id,
      propertyId: t.propertyId,
      type: "Received",
      amount: t.securityDeposit,
      date: t.joiningDate,
      method: "UPI",
      description: "Initial security deposit received at move-in",
    }));
}

export function createSeedDataState(): PGDataState {
  return {
    schemaVersion: PG_SCHEMA_VERSION,
    role: "owner",
    demoTenantId: "ten-2",
    demoStaffId: DEMO_STAFF[0]?.id ?? "stf-1",
    planId: "smart",
    selectedPropertyId: "all",
    properties: [...DEMO_PROPERTIES],
    rooms: [...DEMO_ROOMS],
    beds: [...DEMO_BEDS],
    tenants: [...DEMO_TENANTS],
    leases: buildInitialLeases(DEMO_TENANTS),
    rentRecords: buildInitialRentRecords(DEMO_TENANTS),
    payments: [...DEMO_PAYMENTS],
    expenses: [...DEMO_EXPENSES],
    complaints: [...DEMO_COMPLAINTS],
    maintenanceRequests: buildInitialMaintenanceRequests(),
    enquiries: [...DEMO_ENQUIRIES],
    staff: [...DEMO_STAFF],
    notices: DEMO_NOTICES.map((n) => ({
      ...n,
      category: "General",
      targetTenants: "All Tenants",
      publishDate: n.createdAt,
      status: "Active" as const,
    })),
    depositTransactions: buildInitialDepositTransactions(DEMO_TENANTS),
    depositSettlements: [],
    notifications: [...DEMO_NOTIFICATIONS],
    usage: {
      ...DEMO_USAGE_METRICS,
      history: DEMO_USAGE_METRICS.history.map((h) => ({ ...h })),
    },
  };
}

function isValidDataShape(raw: unknown): raw is PGDataState {
  if (!raw || typeof raw !== "object") return false;
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== PG_SCHEMA_VERSION) return false;
  const requiredArrays = [
    "properties",
    "rooms",
    "beds",
    "tenants",
    "leases",
    "payments",
    "expenses",
    "complaints",
    "enquiries",
    "staff",
    "notices",
    "notifications",
  ];
  return requiredArrays.every((key) => Array.isArray(obj[key]));
}

export function loadPersistedPGState(): {
  state: PGDataState | null;
  corrupted: boolean;
} {
  if (typeof window === "undefined") {
    return { state: null, corrupted: false };
  }
  try {
    const raw = window.localStorage.getItem(PG_STORAGE_KEY);
    if (!raw) return { state: null, corrupted: false };
    const parsed: unknown = JSON.parse(raw);
    if (!isValidDataShape(parsed)) {
      return { state: null, corrupted: true };
    }
    const hydratedState: PGDataState = {
      ...parsed,
      demoStaffId:
        typeof parsed.demoStaffId === "string" && parsed.demoStaffId
          ? parsed.demoStaffId
          : parsed.staff[0]?.id ?? "stf-1",
      rentRecords: Array.isArray(parsed.rentRecords)
        ? parsed.rentRecords
        : buildInitialRentRecords(parsed.tenants),
      maintenanceRequests: Array.isArray(parsed.maintenanceRequests)
        ? parsed.maintenanceRequests
        : buildInitialMaintenanceRequests(),
      depositTransactions: Array.isArray(parsed.depositTransactions)
        ? parsed.depositTransactions
        : buildInitialDepositTransactions(parsed.tenants),
      depositSettlements: Array.isArray(parsed.depositSettlements)
        ? parsed.depositSettlements
        : [],
    };
    return { state: hydratedState, corrupted: false };
  } catch {
    return { state: null, corrupted: true };
  }
}

export function savePersistedPGState(state: PGDataState): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(PG_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedPGState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PG_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
