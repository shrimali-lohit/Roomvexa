import { getTenantBalance, getTenantRentStatus } from "@/lib/utils";
import {
  Bed,
  Complaint,
  DepositTransaction,
  Expense,
  MaintenanceRequest,
  Notice,
  Property,
  RentRecord,
  Room,
  Tenant,
} from "@/types/pg";

export interface DashboardMetrics {
  totalProperties: number;
  totalRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  vacantBeds: number;
  reservedBeds: number;
  occupancyRate: number;
  totalTenants: number;
  activeTenants: number;
  noticePeriodTenantsCount: number;
  rentExpected: number;
  rentCollected: number;
  rentPending: number;
  overdueRent: number;
  monthlyExpenses: number;
  estimatedSurplus: number;
  upcomingCheckoutsCount: number;
  pendingComplaintsCount: number;
  openMaintenanceCount: number;
  activeNoticesCount: number;
  totalDepositsHeld: number;
}

export function computeDashboardMetrics(params: {
  properties: Property[];
  rooms: Room[];
  beds: Bed[];
  tenants: Tenant[];
  rentRecords?: RentRecord[];
  expenses: Expense[];
  complaints: Complaint[];
  maintenanceRequests?: MaintenanceRequest[];
  notices?: Notice[];
  depositTransactions?: DepositTransaction[];
  selectedPropertyId: string | "all";
  activeBillingMonth?: string;
}): DashboardMetrics {
  const {
    properties,
    rooms,
    beds,
    tenants,
    rentRecords = [],
    expenses,
    complaints,
    maintenanceRequests = [],
    notices = [],
    depositTransactions = [],
    selectedPropertyId,
    activeBillingMonth = "2026-11",
  } = params;

  const filterProp = <T extends { propertyId: string }>(items: T[]) =>
    selectedPropertyId === "all"
      ? items
      : items.filter((item) => item.propertyId === selectedPropertyId);

  const fProperties =
    selectedPropertyId === "all"
      ? properties
      : properties.filter((p) => p.id === selectedPropertyId);
  const fRooms = filterProp(rooms);
  const fBeds = filterProp(beds);
  const fTenants = filterProp(tenants);
  const fExpenses = filterProp(expenses);
  const fComplaints = filterProp(complaints);

  const totalBeds = fBeds.length;
  const occupiedBeds = fBeds.filter((b) => b.status === "Occupied").length;
  const vacantBeds = fBeds.filter((b) => b.status === "Vacant").length;
  const reservedBeds = fBeds.filter((b) => b.status === "Reserved").length;
  const occupancyRate =
    totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  const billableTenants = fTenants.filter(
    (t) =>
      t.status === "Active" ||
      t.status === "Notice Period" ||
      t.status === "Checkout Pending"
  );

  const fRentRecords = filterProp(rentRecords).filter(
    (r) => r.billingMonth === activeBillingMonth
  );

  const rentExpected =
    fRentRecords.length > 0
      ? fRentRecords.reduce((sum, r) => sum + r.expectedAmount, 0)
      : billableTenants.reduce((sum, t) => sum + t.monthlyRent, 0);
  const rentCollected =
    fRentRecords.length > 0
      ? fRentRecords.reduce((sum, r) => sum + r.paidAmount, 0)
      : billableTenants.reduce((sum, t) => sum + t.rentPaidThisMonth, 0);
  const rentPending =
    fRentRecords.length > 0
      ? fRentRecords.reduce(
          (sum, r) => sum + Math.max(0, r.expectedAmount - r.paidAmount),
          0
        )
      : billableTenants.reduce((sum, t) => sum + getTenantBalance(t), 0);
  const overdueRent =
    fRentRecords.length > 0
      ? fRentRecords
          .filter((r) => r.status === "Overdue")
          .reduce(
            (sum, r) => sum + Math.max(0, r.expectedAmount - r.paidAmount),
            0
          )
      : billableTenants
          .filter((t) => getTenantRentStatus(t) === "Overdue")
          .reduce((sum, t) => sum + getTenantBalance(t), 0);

  const monthlyExpenses = fExpenses.reduce((sum, e) => sum + e.amount, 0);
  const estimatedSurplus = rentCollected - monthlyExpenses;

  const noticePeriodTenantsCount = fTenants.filter(
    (t) => t.status === "Notice Period" || t.status === "Checkout Pending"
  ).length;
  const upcomingCheckoutsCount = noticePeriodTenantsCount;
  const pendingComplaintsCount = fComplaints.filter(
    (c) => c.status !== "Resolved" && c.status !== "Closed"
  ).length;
  const openMaintenanceCount = filterProp(maintenanceRequests).filter(
    (m) => m.status === "Open" || m.status === "In Progress"
  ).length;
  const activeNoticesCount = notices.filter(
    (n) =>
      (n.status ?? "Active") === "Active" &&
      (selectedPropertyId === "all" ||
        n.propertyId === "all" ||
        n.propertyId === selectedPropertyId)
  ).length;
  const fDepositTx = filterProp(depositTransactions);
  const totalDepositsHeld = Math.max(
    0,
    fDepositTx.reduce((sum, tx) => {
      if (tx.type === "Received") return sum + tx.amount;
      return sum - tx.amount;
    }, 0)
  );

  return {
    totalProperties: fProperties.length,
    totalRooms: fRooms.length,
    totalBeds,
    occupiedBeds,
    vacantBeds,
    reservedBeds,
    occupancyRate,
    totalTenants: fTenants.length,
    activeTenants: billableTenants.length,
    noticePeriodTenantsCount,
    rentExpected,
    rentCollected,
    rentPending,
    overdueRent,
    monthlyExpenses,
    estimatedSurplus,
    upcomingCheckoutsCount,
    pendingComplaintsCount,
    openMaintenanceCount,
    activeNoticesCount,
    totalDepositsHeld,
  };
}
