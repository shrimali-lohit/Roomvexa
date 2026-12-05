"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { hasPlanFeature, PlanFeatureKey, SUBSCRIPTION_PLANS } from "@/config/plans";
import { computeDashboardMetrics, DashboardMetrics } from "@/lib/dashboard-metrics";
import {
  clearPersistedPGState,
  createSeedDataState,
  loadPersistedPGState,
  PGDataState,
  savePersistedPGState,
} from "@/lib/pg-storage";
import {
  checkInExistingTenantRecord,
  checkoutTenantRecord,
  createBedRecord,
  createComplaintRecord,
  createEnquiryRecord,
  createExpenseRecord,
  createMaintenanceRecord,
  createNoticeRecord,
  createPropertyRecord,
  createRoomRecord,
  createStaffRecord,
  createTenantRecord,
  CreateTenantInput,
  deleteBedRecord,
  deleteEnquiryRecord,
  deleteExpenseRecord,
  deletePropertyRecord,
  deleteRoomRecord,
  generateMonthlyRentRecords,
  recordRentPayment,
  recordSecurityDepositRecord,
  RepoResult,
  settleTenantDepositAndCheckoutRecord,
  toggleNoticeArchiveRecord,
  toggleStaffActiveRecord,
  updateBedRecord,
  updateComplaintStatusRecord,
  updateEnquiryStatusRecord,
  updateExpenseRecord,
  updateMaintenanceRecord,
  updatePropertyRecord,
  updateRoomRecord,
  updateStaffRecord,
  updateTenantRecord,
  UpdateTenantInput,
} from "@/services/pg-repository";
import {
  Bed,
  BedStatus,
  Complaint,
  ComplaintPriority,
  ComplaintStatus,
  DepositSettlement,
  DepositTransaction,
  Enquiry,
  EnquiryStatus,
  Expense,
  ExpenseCategory,
  Lease,
  MaintenanceRequest,
  MaintenanceStatus,
  Notice,
  NotificationItem,
  Payment,
  PaymentMethod,
  PlanId,
  Property,
  PropertyStatus,
  PropertyType,
  RentRecord,
  Room,
  RoomStatus,
  RoomType,
  SettlementDeduction,
  SharingType,
  StaffMember,
  Tenant,
  UsageMetrics,
  UserRole,
} from "@/types/pg";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "warning" | "error" | "info";
}

export interface UpgradePromptState {
  open: boolean;
  title: string;
  description: string;
  requiredPlan: PlanId;
}

interface PGStoreContextValue {
  hydrated: boolean;
  role: UserRole;
  setRole: (role: UserRole) => void;
  demoTenantId: string;
  setDemoTenantId: (id: string) => void;
  demoStaffId: string;
  setDemoStaffId: (id: string) => void;
  planId: PlanId;
  setPlanId: (plan: PlanId) => void;
  selectedPropertyId: string | "all";
  setSelectedPropertyId: (id: string | "all") => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;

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
  metrics: DashboardMetrics;

  checkFeature: (feature: PlanFeatureKey, featureLabel: string) => boolean;
  upgradePrompt: UpgradePromptState;
  closeUpgradePrompt: () => void;
  openUpgradePrompt: (title: string, description: string, requiredPlan: PlanId) => void;

  // CRUD Actions
  addProperty: (input: {
    name: string;
    address: string;
    city: string;
    state?: string;
    pinCode?: string;
    description?: string;
    type: PropertyType;
    totalFloors: number;
    managerName: string;
    managerPhone: string;
  }) => boolean;
  updateProperty: (
    id: string,
    updates: {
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
  ) => boolean;
  deleteProperty: (id: string) => boolean;

  addRoom: (input: {
    propertyId: string;
    roomNumber: string;
    building?: string;
    floor: number;
    roomType: RoomType;
    sharingType: SharingType;
    totalBeds: number;
    monthlyRentPerBed: number;
    facilities?: string[];
  }) => boolean;
  updateRoom: (
    roomId: string,
    updates: {
      roomNumber: string;
      building?: string;
      floor: number;
      roomType: RoomType;
      sharingType: SharingType;
      monthlyRentPerBed: number;
      facilities?: string[];
      status: RoomStatus;
    }
  ) => boolean;
  deleteRoom: (roomId: string) => boolean;

  addBed: (input: {
    roomId: string;
    label: string;
    bedCode?: string;
    rent: number;
    status?: BedStatus;
  }) => boolean;
  updateBed: (
    bedId: string,
    updates: {
      label: string;
      bedCode?: string;
      rent: number;
      status: BedStatus;
    }
  ) => boolean;
  deleteBed: (bedId: string) => boolean;

  addTenant: (input: CreateTenantInput) => boolean;
  updateTenant: (tenantId: string, updates: UpdateTenantInput) => boolean;
  checkInExistingTenant: (input: {
    tenantId: string;
    bedId: string;
    checkInDate: string;
    expectedCheckOutDate?: string;
    monthlyRent: number;
    securityDeposit: number;
  }) => boolean;
  checkoutTenant: (
    tenantId: string,
    checkoutDate?: string,
    checkoutReason?: string,
    checkoutRemarks?: string
  ) => boolean;

  generateMonthlyRent: (
    billingMonth: string,
    propertyId?: string | "all"
  ) => boolean;

  collectRent: (input: {
    tenantId: string;
    rentRecordId?: string;
    amount: number;
    method: PaymentMethod;
    date: string;
    referenceNumber?: string;
    notes?: string;
  }) => boolean;

  addExpense: (input: {
    propertyId: string;
    category: ExpenseCategory;
    amount: number;
    date: string;
    paymentMode: PaymentMethod;
    vendorName?: string;
    notes: string;
  }) => boolean;
  updateExpense: (
    expenseId: string,
    updates: {
      propertyId: string;
      category: ExpenseCategory;
      amount: number;
      date: string;
      paymentMode: PaymentMethod;
      vendorName?: string;
      notes: string;
    }
  ) => boolean;
  deleteExpense: (expenseId: string) => boolean;

  submitComplaint: (input: {
    tenantId: string;
    category: string;
    description: string;
    priority: ComplaintPriority;
  }) => boolean;
  updateComplaintStatus: (
    complaintId: string,
    status: ComplaintStatus,
    resolutionNotes?: string,
    assignedStaff?: string
  ) => boolean;

  addMaintenanceRequest: (input: {
    propertyId: string;
    roomId?: string;
    bedId?: string;
    tenantId?: string;
    category: string;
    description: string;
    priority: ComplaintPriority;
    assignedTo?: string;
    estimatedCost?: number;
  }) => boolean;
  updateMaintenanceRequest: (
    requestId: string,
    updates: {
      status: MaintenanceStatus;
      assignedTo?: string;
      actualCost?: number;
      completionDate?: string;
    }
  ) => boolean;

  addEnquiry: (input: {
    prospectName: string;
    mobile: string;
    budget: number;
    preferredPropertyId: string;
    roomType: string;
    moveInDate: string;
    followUpDate: string;
    notes?: string;
  }) => boolean;
  updateEnquiryStatus: (enquiryId: string, status: EnquiryStatus) => boolean;
  deleteEnquiry: (enquiryId: string) => boolean;

  addStaff: (input: Omit<StaffMember, "id">) => boolean;
  updateStaff: (staffId: string, updates: Omit<StaffMember, "id">) => boolean;
  toggleStaffActive: (staffId: string) => boolean;

  createNotice: (input: {
    propertyId: string | "all";
    title: string;
    message: string;
    category?: string;
    targetTenants?: string;
    publishDate?: string;
    expiryDate?: string;
  }) => boolean;
  toggleNoticeArchive: (noticeId: string) => boolean;

  recordSecurityDeposit: (input: {
    tenantId: string;
    amount: number;
    date: string;
    method: PaymentMethod;
    description?: string;
  }) => boolean;
  settleTenantDepositAndCheckout: (input: {
    tenantId: string;
    settlementDate: string;
    deductions: SettlementDeduction[];
    refundMethod: PaymentMethod;
    checkoutReason?: string;
    notes?: string;
  }) => boolean;

  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  incrementAiQueryUsage: () => void;
  resetDemoData: () => void;

  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

const PGStoreContext = createContext<PGStoreContextValue | null>(null);

export function PGStoreProvider({ children }: { children: React.ReactNode }) {
  const [dataState, setDataState] = useState<PGDataState>(() =>
    createSeedDataState()
  );
  const [hydrated, setHydrated] = useState(false);
  const hasLoadedRef = useRef(false);

  const [globalSearch, setGlobalSearch] = useState("");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [upgradePrompt, setUpgradePrompt] = useState<UpgradePromptState>({
    open: false,
    title: "",
    description: "",
    requiredPlan: "smart",
  });

  const pushToast = (toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Load persisted state once on client mount (never overwrite existing saved data)
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    const { state, corrupted } = loadPersistedPGState();
    if (state) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDataState(state);
    } else if (corrupted) {
      pushToast({
        title: "Local data restored",
        description:
          "Saved browser data was unreadable and has been reset to demo defaults.",
        variant: "warning",
      });
    }
    setHydrated(true);
  }, []);

  // Auto-persist changes to localStorage after initial hydration
  useEffect(() => {
    if (!hydrated) return;
    savePersistedPGState(dataState);
  }, [dataState, hydrated]);

  const openUpgradePrompt = (
    title: string,
    description: string,
    requiredPlan: PlanId
  ) => {
    setUpgradePrompt({ open: true, title, description, requiredPlan });
  };

  const closeUpgradePrompt = () => {
    setUpgradePrompt((prev) => ({ ...prev, open: false }));
  };

  const checkFeature = (feature: PlanFeatureKey, featureLabel: string): boolean => {
    if (hasPlanFeature(dataState.planId, feature)) return true;
    const reqPlan: PlanId = SUBSCRIPTION_PLANS.smart.features.includes(feature)
      ? "smart"
      : "ai_pro";
    openUpgradePrompt(
      `Upgrade to ${SUBSCRIPTION_PLANS[reqPlan].name}`,
      `${featureLabel} is available on the ${SUBSCRIPTION_PLANS[reqPlan].name} plan (₹${SUBSCRIPTION_PLANS[reqPlan].priceMonthlyINR.toLocaleString("en-IN")}/month).`,
      reqPlan
    );
    return false;
  };

  const applyRepoResult = (
    result: RepoResult,
    successTitle: string
  ): boolean => {
    if (!result.ok) {
      if (result.code === "PLAN_LIMIT") {
        const nextPlan: PlanId =
          dataState.planId === "basic" ? "smart" : "ai_pro";
        openUpgradePrompt(
          "Property Limit Reached",
          `${result.error} Upgrade to ${SUBSCRIPTION_PLANS[nextPlan].name} to add more PG properties.`,
          nextPlan
        );
      } else {
        pushToast({
          title: "Action blocked",
          description: result.error,
          variant: "error",
        });
      }
      return false;
    }

    setDataState(result.state);
    pushToast({
      title: successTitle,
      description: result.message,
      variant: "success",
    });
    return true;
  };

  const metrics = useMemo(
    () =>
      computeDashboardMetrics({
        properties: dataState.properties,
        rooms: dataState.rooms,
        beds: dataState.beds,
        tenants: dataState.tenants,
        rentRecords: dataState.rentRecords,
        expenses: dataState.expenses,
        complaints: dataState.complaints,
        maintenanceRequests: dataState.maintenanceRequests,
        notices: dataState.notices,
        depositTransactions: dataState.depositTransactions,
        selectedPropertyId: dataState.selectedPropertyId,
      }),
    [
      dataState.properties,
      dataState.rooms,
      dataState.beds,
      dataState.tenants,
      dataState.rentRecords,
      dataState.expenses,
      dataState.complaints,
      dataState.maintenanceRequests,
      dataState.notices,
      dataState.depositTransactions,
      dataState.selectedPropertyId,
    ]
  );

  const setRole = (role: UserRole) =>
    setDataState((prev) => ({ ...prev, role }));
  const setDemoTenantId = (demoTenantId: string) =>
    setDataState((prev) => ({ ...prev, demoTenantId }));
  const setDemoStaffId = (demoStaffId: string) =>
    setDataState((prev) => ({ ...prev, demoStaffId }));
  const setPlanId = (planId: PlanId) =>
    setDataState((prev) => ({ ...prev, planId }));
  const setSelectedPropertyId = (selectedPropertyId: string | "all") =>
    setDataState((prev) => ({ ...prev, selectedPropertyId }));

  const addProperty: PGStoreContextValue["addProperty"] = (input) =>
    applyRepoResult(createPropertyRecord(dataState, input), "Property added");

  const updateProperty: PGStoreContextValue["updateProperty"] = (id, updates) =>
    applyRepoResult(
      updatePropertyRecord(dataState, id, updates),
      "Property updated"
    );

  const deleteProperty: PGStoreContextValue["deleteProperty"] = (id) =>
    applyRepoResult(deletePropertyRecord(dataState, id), "Property deleted");

  const addRoom: PGStoreContextValue["addRoom"] = (input) =>
    applyRepoResult(createRoomRecord(dataState, input), "Room added");

  const updateRoom: PGStoreContextValue["updateRoom"] = (roomId, updates) =>
    applyRepoResult(updateRoomRecord(dataState, roomId, updates), "Room updated");

  const deleteRoom: PGStoreContextValue["deleteRoom"] = (roomId) =>
    applyRepoResult(deleteRoomRecord(dataState, roomId), "Room deleted");

  const addBed: PGStoreContextValue["addBed"] = (input) =>
    applyRepoResult(createBedRecord(dataState, input), "Bed added");

  const updateBed: PGStoreContextValue["updateBed"] = (bedId, updates) =>
    applyRepoResult(updateBedRecord(dataState, bedId, updates), "Bed updated");

  const deleteBed: PGStoreContextValue["deleteBed"] = (bedId) =>
    applyRepoResult(deleteBedRecord(dataState, bedId), "Bed deleted");

  const addTenant: PGStoreContextValue["addTenant"] = (input) =>
    applyRepoResult(createTenantRecord(dataState, input), "Tenant onboarded");

  const updateTenant: PGStoreContextValue["updateTenant"] = (id, updates) =>
    applyRepoResult(updateTenantRecord(dataState, id, updates), "Tenant updated");

  const checkInExistingTenant: PGStoreContextValue["checkInExistingTenant"] = (
    input
  ) =>
    applyRepoResult(
      checkInExistingTenantRecord(dataState, input),
      "Tenant checked in"
    );

  const checkoutTenant: PGStoreContextValue["checkoutTenant"] = (
    id,
    date,
    reason,
    remarks
  ) =>
    applyRepoResult(
      checkoutTenantRecord(dataState, id, date, reason, remarks),
      "Tenant checked out"
    );

  const generateMonthlyRent: PGStoreContextValue["generateMonthlyRent"] = (
    billingMonth,
    propertyId
  ) =>
    applyRepoResult(
      generateMonthlyRentRecords(dataState, { billingMonth, propertyId }),
      "Monthly rent generated"
    );

  const collectRent: PGStoreContextValue["collectRent"] = (input) =>
    applyRepoResult(recordRentPayment(dataState, input), "Payment recorded");

  const addExpense: PGStoreContextValue["addExpense"] = (input) =>
    applyRepoResult(createExpenseRecord(dataState, input), "Expense added");

  const updateExpense: PGStoreContextValue["updateExpense"] = (id, updates) =>
    applyRepoResult(updateExpenseRecord(dataState, id, updates), "Expense updated");

  const deleteExpense: PGStoreContextValue["deleteExpense"] = (id) =>
    applyRepoResult(deleteExpenseRecord(dataState, id), "Expense deleted");

  const submitComplaint: PGStoreContextValue["submitComplaint"] = (input) =>
    applyRepoResult(
      createComplaintRecord(dataState, input),
      "Complaint submitted"
    );

  const updateComplaintStatus: PGStoreContextValue["updateComplaintStatus"] = (
    id,
    status,
    notes,
    assignedStaff
  ) =>
    applyRepoResult(
      updateComplaintStatusRecord(dataState, id, status, notes, assignedStaff),
      "Complaint updated"
    );

  const addMaintenanceRequest: PGStoreContextValue["addMaintenanceRequest"] = (
    input
  ) =>
    applyRepoResult(
      createMaintenanceRecord(dataState, input),
      "Maintenance request created"
    );

  const updateMaintenanceRequest: PGStoreContextValue["updateMaintenanceRequest"] =
    (id, updates) =>
      applyRepoResult(
        updateMaintenanceRecord(dataState, id, updates),
        "Maintenance updated"
      );

  const addEnquiry: PGStoreContextValue["addEnquiry"] = (input) =>
    applyRepoResult(createEnquiryRecord(dataState, input), "Enquiry saved");

  const updateEnquiryStatus: PGStoreContextValue["updateEnquiryStatus"] = (
    id,
    status
  ) =>
    applyRepoResult(
      updateEnquiryStatusRecord(dataState, id, status),
      "Enquiry updated"
    );

  const deleteEnquiry: PGStoreContextValue["deleteEnquiry"] = (id) =>
    applyRepoResult(deleteEnquiryRecord(dataState, id), "Enquiry deleted");

  const addStaff: PGStoreContextValue["addStaff"] = (input) =>
    applyRepoResult(createStaffRecord(dataState, input), "Staff member added");

  const updateStaff: PGStoreContextValue["updateStaff"] = (id, updates) =>
    applyRepoResult(updateStaffRecord(dataState, id, updates), "Staff updated");

  const toggleStaffActive: PGStoreContextValue["toggleStaffActive"] = (id) =>
    applyRepoResult(toggleStaffActiveRecord(dataState, id), "Staff updated");

  const createNotice: PGStoreContextValue["createNotice"] = (input) =>
    applyRepoResult(
      createNoticeRecord(dataState, {
        ...input,
        createdBy: dataState.role === "owner" ? "Owner" : "Staff",
      }),
      "Notice published"
    );

  const toggleNoticeArchive: PGStoreContextValue["toggleNoticeArchive"] = (
    id
  ) => applyRepoResult(toggleNoticeArchiveRecord(dataState, id), "Notice updated");

  const recordSecurityDeposit: PGStoreContextValue["recordSecurityDeposit"] = (
    input
  ) =>
    applyRepoResult(
      recordSecurityDepositRecord(dataState, input),
      "Security deposit recorded"
    );

  const settleTenantDepositAndCheckout: PGStoreContextValue["settleTenantDepositAndCheckout"] =
    (input) =>
      applyRepoResult(
        settleTenantDepositAndCheckoutRecord(dataState, input),
        "Deposit settled"
      );

  const markAllNotificationsRead = () => {
    setDataState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const markNotificationRead = (id: string) => {
    setDataState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const incrementAiQueryUsage = () => {
    setDataState((prev) => ({
      ...prev,
      usage: {
        ...prev.usage,
        aiQueriesUsed: prev.usage.aiQueriesUsed + 1,
        aiCreditsRemaining: Math.max(0, prev.usage.aiCreditsRemaining - 1),
      },
    }));
  };

  const resetDemoData = () => {
    clearPersistedPGState();
    const fresh = createSeedDataState();
    setDataState(fresh);
    savePersistedPGState(fresh);
    pushToast({
      title: "Demo data reset",
      description: "All local changes cleared and demo records restored.",
      variant: "info",
    });
  };

  return (
    <PGStoreContext.Provider
      value={{
        hydrated,
        role: dataState.role,
        setRole,
        demoTenantId: dataState.demoTenantId,
        setDemoTenantId,
        demoStaffId: dataState.demoStaffId,
        setDemoStaffId,
        planId: dataState.planId,
        setPlanId,
        selectedPropertyId: dataState.selectedPropertyId,
        setSelectedPropertyId,
        globalSearch,
        setGlobalSearch,
        properties: dataState.properties,
        rooms: dataState.rooms,
        beds: dataState.beds,
        tenants: dataState.tenants,
        leases: dataState.leases,
        rentRecords: dataState.rentRecords,
        payments: dataState.payments,
        expenses: dataState.expenses,
        complaints: dataState.complaints,
        maintenanceRequests: dataState.maintenanceRequests,
        enquiries: dataState.enquiries,
        staff: dataState.staff,
        notices: dataState.notices,
        depositTransactions: dataState.depositTransactions,
        depositSettlements: dataState.depositSettlements,
        notifications: dataState.notifications,
        usage: dataState.usage,
        metrics,
        checkFeature,
        upgradePrompt,
        closeUpgradePrompt,
        openUpgradePrompt,
        addProperty,
        updateProperty,
        deleteProperty,
        addRoom,
        updateRoom,
        deleteRoom,
        addBed,
        updateBed,
        deleteBed,
        addTenant,
        updateTenant,
        checkInExistingTenant,
        checkoutTenant,
        generateMonthlyRent,
        collectRent,
        addExpense,
        updateExpense,
        deleteExpense,
        submitComplaint,
        updateComplaintStatus,
        addMaintenanceRequest,
        updateMaintenanceRequest,
        addEnquiry,
        updateEnquiryStatus,
        deleteEnquiry,
        addStaff,
        updateStaff,
        toggleStaffActive,
        createNotice,
        toggleNoticeArchive,
        recordSecurityDeposit,
        settleTenantDepositAndCheckout,
        markAllNotificationsRead,
        markNotificationRead,
        incrementAiQueryUsage,
        resetDemoData,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </PGStoreContext.Provider>
  );
}

export function usePGStore() {
  const ctx = useContext(PGStoreContext);
  if (!ctx) {
    throw new Error("usePGStore must be used inside PGStoreProvider");
  }
  return ctx;
}
