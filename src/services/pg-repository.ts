import {
  canAddAnotherProperty,
  canAddAnotherRoom,
  SUBSCRIPTION_PLANS,
} from "@/config/plans";
import { computeRentRecordStatus, PGDataState } from "@/lib/pg-storage";
import { isValidEmail, isValidPhoneIN } from "@/lib/utils";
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
  IdentityDocType,
  Lease,
  MaintenanceRequest,
  MaintenanceStatus,
  Notice,
  Payment,
  PaymentMethod,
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
  TenantGender,
  TenantStatus,
} from "@/types/pg";

export type RepoResult<T = PGDataState> =
  | { ok: true; state: T; message: string }
  | {
      ok: false;
      error: string;
      code: "PLAN_LIMIT" | "VALIDATION" | "CONFLICT" | "NOT_FOUND";
    };

let seq = 0;
function nextId(prefix: string): string {
  seq += 1;
  return `${prefix}-${Date.now()}-${seq}`;
}

export function createPropertyRecord(
  state: PGDataState,
  input: {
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
  }
): RepoResult {
  if (!canAddAnotherProperty(state.planId, state.properties.length)) {
    const plan = SUBSCRIPTION_PLANS[state.planId];
    return {
      ok: false,
      code: "PLAN_LIMIT",
      error: `Your ${plan.name} plan supports up to ${plan.maxProperties} ${
        plan.maxProperties === 1 ? "property" : "properties"
      }.`,
    };
  }
  if (!input.name.trim() || !input.address.trim() || !input.city.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Property name, address, and city are required.",
    };
  }
  if (!Number.isFinite(input.totalFloors) || input.totalFloors < 1) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Total floors must be at least 1.",
    };
  }

  const newProp: Property = {
    id: nextId("prop"),
    name: input.name.trim(),
    address: input.address.trim(),
    city: input.city.trim(),
    state: input.state?.trim() || undefined,
    pinCode: input.pinCode?.trim() || undefined,
    description: input.description?.trim() || undefined,
    type: input.type,
    totalFloors: Math.floor(input.totalFloors),
    status: "Active",
    managerName: input.managerName.trim() || "Owner",
    managerPhone: input.managerPhone.trim() || "+91 98000 00000",
  };

  return {
    ok: true,
    message: `${newProp.name} added to your portfolio.`,
    state: {
      ...state,
      properties: [newProp, ...state.properties],
      notifications: [
        {
          id: nextId("n"),
          category: "System",
          title: "New Property Added",
          description: `${newProp.name} (${newProp.city}) added to your portfolio.`,
          timestamp: "Just now",
          read: false,
          propertyId: newProp.id,
        },
        ...state.notifications,
      ],
    },
  };
}

export function updatePropertyRecord(
  state: PGDataState,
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
): RepoResult {
  const existing = state.properties.find((p) => p.id === id);
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "Property not found." };
  }
  if (!updates.name.trim() || !updates.address.trim() || !updates.city.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Property name, address, and city are required.",
    };
  }
  if (!Number.isFinite(updates.totalFloors) || updates.totalFloors < 1) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Total floors must be at least 1.",
    };
  }

  return {
    ok: true,
    message: `${updates.name.trim()} updated.`,
    state: {
      ...state,
      properties: state.properties.map((p) =>
        p.id === id
          ? {
              ...p,
              name: updates.name.trim(),
              address: updates.address.trim(),
              city: updates.city.trim(),
              state: updates.state?.trim() || undefined,
              pinCode: updates.pinCode?.trim() || undefined,
              description: updates.description?.trim() || undefined,
              type: updates.type,
              totalFloors: Math.floor(updates.totalFloors),
              status: updates.status,
              managerName: updates.managerName.trim() || "Owner",
              managerPhone: updates.managerPhone.trim() || p.managerPhone,
            }
          : p
      ),
    },
  };
}

export function deletePropertyRecord(
  state: PGDataState,
  id: string
): RepoResult {
  const prop = state.properties.find((p) => p.id === id);
  if (!prop) {
    return { ok: false, code: "NOT_FOUND", error: "Property not found." };
  }

  const hasActiveTenants = state.tenants.some(
    (t) => t.propertyId === id && t.status !== "Checked Out"
  );
  const hasOccupiedBeds = state.beds.some(
    (b) => b.propertyId === id && b.status !== "Vacant"
  );

  if (hasActiveTenants || hasOccupiedBeds) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `Cannot delete "${prop.name}" while it has active tenants or occupied/reserved beds. Check out tenants first.`,
    };
  }

  return {
    ok: true,
    message: `"${prop.name}" deleted.`,
    state: {
      ...state,
      selectedPropertyId:
        state.selectedPropertyId === id ? "all" : state.selectedPropertyId,
      properties: state.properties.filter((p) => p.id !== id),
      rooms: state.rooms.filter((r) => r.propertyId !== id),
      beds: state.beds.filter((b) => b.propertyId !== id),
    },
  };
}

export interface CreateTenantInput {
  tenantCode?: string;
  fullName: string;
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
  checkInDate?: string;
  expectedCheckOutDate?: string;
  monthlyRent: number;
  securityDeposit: number;
  dueDay: number;
  notes?: string;
}

export function createTenantRecord(
  state: PGDataState,
  input: CreateTenantInput
): RepoResult {
  if (!input.fullName.trim() || !input.phone.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Tenant full name and mobile number are required.",
    };
  }
  if (!isValidPhoneIN(input.phone)) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Please enter a valid 10-digit mobile number.",
    };
  }
  if (input.email && !isValidEmail(input.email)) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Please enter a valid email address.",
    };
  }
  if (!Number.isFinite(input.monthlyRent) || input.monthlyRent <= 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Monthly rent must be greater than 0.",
    };
  }
  if (!Number.isFinite(input.securityDeposit) || input.securityDeposit < 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Security deposit cannot be negative.",
    };
  }
  if (input.dueDay < 1 || input.dueDay > 28) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Rent due day must be between 1 and 28.",
    };
  }

  const code = (
    input.tenantCode?.trim() || `PG-${1010 + state.tenants.length}`
  ).toUpperCase();
  if (state.tenants.some((t) => t.tenantCode.toUpperCase() === code)) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `Tenant code "${code}" already exists. Please use a unique code.`,
    };
  }

  const bed = state.beds.find((b) => b.id === input.bedId);
  if (!bed) {
    return {
      ok: false,
      code: "NOT_FOUND",
      error: "Selected bed does not exist.",
    };
  }
  if (bed.status !== "Vacant") {
    return {
      ok: false,
      code: "CONFLICT",
      error: `${bed.label} is currently ${bed.status}. Select a vacant bed.`,
    };
  }

  const bedAlreadyAssigned = state.tenants.some(
    (t) =>
      t.bedId === bed.id &&
      (t.status === "Active" ||
        t.status === "Notice Period" ||
        t.status === "Checkout Pending")
  );
  if (bedAlreadyAssigned) {
    return {
      ok: false,
      code: "CONFLICT",
      error: "One bed cannot have two active tenants.",
    };
  }

  const newId = nextId("ten");
  const nowIso = new Date().toISOString();
  const checkIn = input.checkInDate || nowIso.slice(0, 10);
  const emergencyPhone =
    input.emergencyContactPhone?.trim() ||
    input.emergencyContact.trim() ||
    input.phone.trim();

  const newTenant: Tenant = {
    id: newId,
    tenantCode: code,
    fullName: input.fullName.trim(),
    gender: input.gender,
    dateOfBirth: input.dateOfBirth || undefined,
    phone: input.phone.trim(),
    alternatePhone: input.alternatePhone?.trim() || undefined,
    email: input.email?.trim() || undefined,
    permanentAddress: input.permanentAddress?.trim() || undefined,
    city: input.city?.trim() || undefined,
    state: input.state?.trim() || undefined,
    pinCode: input.pinCode?.trim() || undefined,
    emergencyContact: emergencyPhone,
    emergencyContactName: input.emergencyContactName?.trim() || undefined,
    emergencyContactPhone: emergencyPhone,
    emergencyContactRelation:
      input.emergencyContactRelation?.trim() || undefined,
    identityDocumentType: input.identityDocumentType,
    identityDocumentNumber: input.identityDocumentNumber?.trim() || undefined,
    propertyId: bed.propertyId,
    roomId: bed.roomId,
    bedId: bed.id,
    joiningDate: checkIn,
    checkInDate: checkIn,
    expectedCheckOutDate: input.expectedCheckOutDate || undefined,
    monthlyRent: input.monthlyRent,
    securityDeposit: input.securityDeposit,
    dueDay: Math.floor(input.dueDay),
    status: "Active",
    rentPaidThisMonth: 0,
    notes: input.notes?.trim() || undefined,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const newLease: Lease = {
    id: nextId("lease"),
    tenantId: newId,
    propertyId: bed.propertyId,
    roomId: bed.roomId,
    bedId: bed.id,
    startDate: checkIn,
    monthlyRent: input.monthlyRent,
    securityDeposit: input.securityDeposit,
    dueDay: Math.floor(input.dueDay),
    status: "Active",
  };

  return {
    ok: true,
    message: `${newTenant.fullName} (${newTenant.tenantCode}) checked into ${bed.label}.`,
    state: {
      ...state,
      tenants: [newTenant, ...state.tenants],
      leases: [newLease, ...state.leases],
      beds: state.beds.map((b) =>
        b.id === bed.id
          ? {
              ...b,
              status: "Occupied",
              tenantId: newId,
              moveInDate: checkIn,
            }
          : b
      ),
    },
  };
}

export interface UpdateTenantInput {
  tenantCode?: string;
  fullName: string;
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
  expectedCheckOutDate?: string;
  monthlyRent: number;
  securityDeposit: number;
  dueDay: number;
  status?: Exclude<TenantStatus, "Checked Out">;
  notes?: string;
}

export function updateTenantRecord(
  state: PGDataState,
  tenantId: string,
  updates: UpdateTenantInput
): RepoResult {
  const existing = state.tenants.find((t) => t.id === tenantId);
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "Tenant not found." };
  }
  if (!updates.fullName.trim() || !updates.phone.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Full name and phone are required.",
    };
  }
  if (!isValidPhoneIN(updates.phone)) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Please enter a valid 10-digit mobile number.",
    };
  }
  if (updates.email && !isValidEmail(updates.email)) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Please enter a valid email address.",
    };
  }
  if (!Number.isFinite(updates.monthlyRent) || updates.monthlyRent <= 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Monthly rent must be greater than 0.",
    };
  }
  const nextCode = (updates.tenantCode?.trim() || existing.tenantCode).toUpperCase();
  if (
    state.tenants.some(
      (t) => t.id !== tenantId && t.tenantCode.toUpperCase() === nextCode
    )
  ) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `Tenant code "${nextCode}" is already used by another tenant.`,
    };
  }

  const nowIso = new Date().toISOString();
  const emergencyPhone =
    updates.emergencyContactPhone?.trim() ||
    updates.emergencyContact.trim() ||
    existing.emergencyContact;

  return {
    ok: true,
    message: `${updates.fullName.trim()} updated.`,
    state: {
      ...state,
      tenants: state.tenants.map((t) =>
        t.id === tenantId
          ? {
              ...t,
              tenantCode: nextCode,
              fullName: updates.fullName.trim(),
              gender: updates.gender ?? t.gender,
              dateOfBirth: updates.dateOfBirth ?? t.dateOfBirth,
              phone: updates.phone.trim(),
              alternatePhone: updates.alternatePhone?.trim() || undefined,
              email: updates.email?.trim() || undefined,
              permanentAddress: updates.permanentAddress?.trim() || undefined,
              city: updates.city?.trim() || undefined,
              state: updates.state?.trim() || undefined,
              pinCode: updates.pinCode?.trim() || undefined,
              emergencyContact: emergencyPhone,
              emergencyContactName:
                updates.emergencyContactName?.trim() || t.emergencyContactName,
              emergencyContactPhone: emergencyPhone,
              emergencyContactRelation:
                updates.emergencyContactRelation?.trim() ||
                t.emergencyContactRelation,
              identityDocumentType:
                updates.identityDocumentType ?? t.identityDocumentType,
              identityDocumentNumber:
                updates.identityDocumentNumber?.trim() ||
                t.identityDocumentNumber,
              expectedCheckOutDate:
                updates.expectedCheckOutDate ?? t.expectedCheckOutDate,
              monthlyRent: updates.monthlyRent,
              securityDeposit: updates.securityDeposit,
              dueDay: updates.dueDay,
              status:
                t.status === "Checked Out"
                  ? "Checked Out"
                  : updates.status ?? t.status,
              notes: updates.notes?.trim() || undefined,
              updatedAt: nowIso,
            }
          : t
      ),
      leases: state.leases.map((l) =>
        l.tenantId === tenantId && l.status !== "Ended"
          ? {
              ...l,
              monthlyRent: updates.monthlyRent,
              securityDeposit: updates.securityDeposit,
              dueDay: updates.dueDay,
              status:
                updates.status === "Notice Period" ||
                updates.status === "Checkout Pending"
                  ? "Notice Given"
                  : "Active",
            }
          : l
      ),
    },
  };
}

export function checkInExistingTenantRecord(
  state: PGDataState,
  input: {
    tenantId: string;
    bedId: string;
    checkInDate: string;
    expectedCheckOutDate?: string;
    monthlyRent: number;
    securityDeposit: number;
  }
): RepoResult {
  const tenant = state.tenants.find((t) => t.id === input.tenantId);
  if (!tenant) {
    return { ok: false, code: "NOT_FOUND", error: "Tenant not found." };
  }
  if (
    tenant.status === "Active" ||
    tenant.status === "Notice Period" ||
    tenant.status === "Checkout Pending"
  ) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `${tenant.fullName} is already ${tenant.status}. Check them out before assigning a new bed.`,
    };
  }
  const bed = state.beds.find((b) => b.id === input.bedId);
  if (!bed) {
    return { ok: false, code: "NOT_FOUND", error: "Bed not found." };
  }
  if (bed.status !== "Vacant") {
    return {
      ok: false,
      code: "CONFLICT",
      error: `${bed.label} is ${bed.status}. Only vacant beds can be assigned.`,
    };
  }
  if (
    state.tenants.some(
      (t) =>
        t.bedId === bed.id &&
        (t.status === "Active" ||
          t.status === "Notice Period" ||
          t.status === "Checkout Pending")
    )
  ) {
    return {
      ok: false,
      code: "CONFLICT",
      error: "One bed cannot have two active tenants.",
    };
  }
  if (!Number.isFinite(input.monthlyRent) || input.monthlyRent <= 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Monthly rent must be greater than 0.",
    };
  }

  const nowIso = new Date().toISOString();
  const checkIn = input.checkInDate || nowIso.slice(0, 10);
  const newLease: Lease = {
    id: nextId("lease"),
    tenantId: tenant.id,
    propertyId: bed.propertyId,
    roomId: bed.roomId,
    bedId: bed.id,
    startDate: checkIn,
    monthlyRent: input.monthlyRent,
    securityDeposit: input.securityDeposit,
    dueDay: tenant.dueDay,
    status: "Active",
  };

  return {
    ok: true,
    message: `${tenant.fullName} checked into ${bed.label}.`,
    state: {
      ...state,
      tenants: state.tenants.map((t) =>
        t.id === tenant.id
          ? {
              ...t,
              propertyId: bed.propertyId,
              roomId: bed.roomId,
              bedId: bed.id,
              joiningDate: checkIn,
              checkInDate: checkIn,
              expectedCheckOutDate: input.expectedCheckOutDate || undefined,
              actualCheckOutDate: undefined,
              checkoutDate: undefined,
              monthlyRent: input.monthlyRent,
              securityDeposit: input.securityDeposit,
              status: "Active",
              updatedAt: nowIso,
            }
          : t
      ),
      leases: [newLease, ...state.leases],
      beds: state.beds.map((b) =>
        b.id === bed.id
          ? {
              ...b,
              status: "Occupied",
              tenantId: tenant.id,
              moveInDate: checkIn,
            }
          : b
      ),
    },
  };
}

export function checkoutTenantRecord(
  state: PGDataState,
  tenantId: string,
  checkoutDate?: string,
  checkoutReason?: string,
  checkoutRemarks?: string
): RepoResult {
  const tenant = state.tenants.find((t) => t.id === tenantId);
  if (!tenant) {
    return { ok: false, code: "NOT_FOUND", error: "Tenant not found." };
  }
  if (tenant.status === "Checked Out") {
    return {
      ok: false,
      code: "CONFLICT",
      error: `${tenant.fullName} is already checked out.`,
    };
  }

  const endDate = checkoutDate || new Date().toISOString().slice(0, 10);
  const nowIso = new Date().toISOString();

  return {
    ok: true,
    message: `${tenant.fullName} checked out. Bed is now Vacant and history is preserved.`,
    state: {
      ...state,
      tenants: state.tenants.map((t) =>
        t.id === tenantId
          ? {
              ...t,
              status: "Checked Out",
              checkoutDate: endDate,
              actualCheckOutDate: endDate,
              checkoutReason: checkoutReason?.trim() || undefined,
              checkoutRemarks: checkoutRemarks?.trim() || undefined,
              updatedAt: nowIso,
            }
          : t
      ),
      leases: state.leases.map((l) =>
        l.tenantId === tenantId && l.status !== "Ended"
          ? { ...l, status: "Ended", endDate }
          : l
      ),
      beds: state.beds.map((b) =>
        b.id === tenant.bedId && b.tenantId === tenant.id
          ? { ...b, status: "Vacant", tenantId: undefined, moveInDate: undefined }
          : b
      ),
      notifications: [
        {
          id: nextId("n"),
          category: "Checkout",
          title: "Tenant Checked Out",
          description: `${tenant.fullName} checked out on ${endDate}. Bed marked Vacant.`,
          timestamp: "Just now",
          read: false,
          propertyId: tenant.propertyId,
          tenantId: tenant.id,
        },
        ...state.notifications,
      ],
    },
  };
}

export function generateMonthlyRentRecords(
  state: PGDataState,
  input: {
    billingMonth: string; // YYYY-MM
    propertyId?: string | "all";
  }
): RepoResult {
  const { billingMonth, propertyId = "all" } = input;
  if (!/^\d{4}-\d{2}$/.test(billingMonth)) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Please select a valid billing month (YYYY-MM).",
    };
  }

  const eligibleTenants = state.tenants.filter(
    (t) =>
      (propertyId === "all" || t.propertyId === propertyId) &&
      (t.status === "Active" ||
        t.status === "Notice Period" ||
        t.status === "Checkout Pending")
  );

  if (eligibleTenants.length === 0) {
    return {
      ok: false,
      code: "NOT_FOUND",
      error: "No active tenants found for the selected property.",
    };
  }

  const nowIso = new Date().toISOString();
  const newRecords: RentRecord[] = [];

  for (const t of eligibleTenants) {
    const exists = state.rentRecords.some(
      (r) => r.tenantId === t.id && r.billingMonth === billingMonth
    );
    if (exists) continue;

    const dd = String(Math.min(28, Math.max(1, t.dueDay))).padStart(2, "0");
    const dueDate = `${billingMonth}-${dd}`;
    newRecords.push({
      id: `rent-${t.id}-${billingMonth}`,
      tenantId: t.id,
      propertyId: t.propertyId,
      roomId: t.roomId,
      bedId: t.bedId,
      billingMonth,
      expectedAmount: t.monthlyRent,
      paidAmount: 0,
      dueDate,
      status: computeRentRecordStatus({
        expectedAmount: t.monthlyRent,
        paidAmount: 0,
        dueDate,
      }),
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  }

  if (newRecords.length === 0) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `Rent records for ${billingMonth} have already been generated for all active tenants.`,
    };
  }

  return {
    ok: true,
    message: `Generated ${newRecords.length} rent record(s) for ${billingMonth}.`,
    state: {
      ...state,
      rentRecords: [...newRecords, ...state.rentRecords],
    },
  };
}

function formatMonthLabel(billingMonth: string): string {
  const [y, m] = billingMonth.split("-");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const idx = Number(m) - 1;
  return `${months[idx] ?? m} ${y}`;
}

export function recordRentPayment(
  state: PGDataState,
  input: {
    tenantId: string;
    rentRecordId?: string;
    amount: number;
    method: PaymentMethod;
    date: string;
    referenceNumber?: string;
    notes?: string;
  }
): RepoResult {
  const tenant = state.tenants.find((t) => t.id === input.tenantId);
  if (!tenant) {
    return { ok: false, code: "NOT_FOUND", error: "Tenant not found." };
  }
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Payment amount must be greater than 0.",
    };
  }

  const targetRecord = input.rentRecordId
    ? state.rentRecords.find((r) => r.id === input.rentRecordId)
    : state.rentRecords.find(
        (r) => r.tenantId === tenant.id && r.billingMonth === "2026-11"
      ) ??
      state.rentRecords.find(
        (r) => r.tenantId === tenant.id && r.paidAmount < r.expectedAmount
      );

  const outstanding = targetRecord
    ? Math.max(0, targetRecord.expectedAmount - targetRecord.paidAmount)
    : Math.max(0, tenant.monthlyRent - tenant.rentPaidThisMonth);

  if (outstanding <= 0) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `${tenant.fullName} has no outstanding rent balance.`,
    };
  }

  if (input.amount > outstanding) {
    return {
      ok: false,
      code: "VALIDATION",
      error: `Payment ₹${input.amount.toLocaleString(
        "en-IN"
      )} exceeds outstanding balance of ₹${outstanding.toLocaleString("en-IN")}.`,
    };
  }

  const remainingBalance = Math.max(0, outstanding - input.amount);
  const billingMonth = targetRecord?.billingMonth ?? "2026-11";
  const nowIso = new Date().toISOString();

  const newPayment: Payment = {
    id: nextId("pay"),
    receiptNo: `RCP-2026-${1120 + state.payments.length}`,
    rentRecordId: targetRecord?.id,
    tenantId: tenant.id,
    propertyId: tenant.propertyId,
    amount: input.amount,
    date: input.date || nowIso.slice(0, 10),
    method: input.method,
    monthFor: formatMonthLabel(billingMonth),
    referenceNumber: input.referenceNumber?.trim() || undefined,
    remainingBalance,
    notes: input.notes?.trim() || undefined,
  };

  const updatedRentRecords = targetRecord
    ? state.rentRecords.map((r) => {
        if (r.id !== targetRecord.id) return r;
        const nextPaid = r.paidAmount + input.amount;
        return {
          ...r,
          paidAmount: nextPaid,
          status: computeRentRecordStatus({
            expectedAmount: r.expectedAmount,
            paidAmount: nextPaid,
            dueDate: r.dueDate,
          }),
          updatedAt: nowIso,
        };
      })
    : state.rentRecords;

  const isCurrentMonth = billingMonth === "2026-11";

  return {
    ok: true,
    message: `Receipt ${newPayment.receiptNo} generated for ${tenant.fullName}.`,
    state: {
      ...state,
      payments: [newPayment, ...state.payments],
      rentRecords: updatedRentRecords,
      tenants: state.tenants.map((t) =>
        t.id === tenant.id && isCurrentMonth
          ? { ...t, rentPaidThisMonth: t.rentPaidThisMonth + input.amount }
          : t
      ),
      notifications: [
        {
          id: nextId("n"),
          category: "Payments",
          title: "Rent Collected",
          description: `Recorded ₹${input.amount.toLocaleString("en-IN")} from ${
            tenant.fullName
          } (${input.method}).`,
          timestamp: "Just now",
          read: false,
          propertyId: tenant.propertyId,
          tenantId: tenant.id,
        },
        ...state.notifications,
      ],
    },
  };
}

export function createExpenseRecord(
  state: PGDataState,
  input: {
    propertyId: string;
    category: ExpenseCategory;
    amount: number;
    date: string;
    paymentMode: PaymentMethod;
    vendorName?: string;
    notes: string;
  }
): RepoResult {
  if (!state.properties.some((p) => p.id === input.propertyId)) {
    return {
      ok: false,
      code: "NOT_FOUND",
      error: "Please select a valid property.",
    };
  }
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Expense amount must be greater than 0.",
    };
  }

  const newExpense: Expense = {
    id: nextId("exp"),
    propertyId: input.propertyId,
    category: input.category,
    amount: input.amount,
    date: input.date || new Date().toISOString().slice(0, 10),
    paymentMode: input.paymentMode,
    vendorName: input.vendorName?.trim() || undefined,
    notes: input.notes.trim() || `${input.category} expense`,
  };

  return {
    ok: true,
    message: `₹${input.amount.toLocaleString("en-IN")} added under ${input.category}.`,
    state: {
      ...state,
      expenses: [newExpense, ...state.expenses],
    },
  };
}

export function updateExpenseRecord(
  state: PGDataState,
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
): RepoResult {
  const existing = state.expenses.find((e) => e.id === expenseId);
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "Expense not found." };
  }
  if (!Number.isFinite(updates.amount) || updates.amount <= 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Expense amount must be greater than 0.",
    };
  }
  return {
    ok: true,
    message: `Expense (${updates.category}) updated.`,
    state: {
      ...state,
      expenses: state.expenses.map((e) =>
        e.id === expenseId
          ? {
              ...e,
              propertyId: updates.propertyId,
              category: updates.category,
              amount: updates.amount,
              date: updates.date,
              paymentMode: updates.paymentMode,
              vendorName: updates.vendorName?.trim() || undefined,
              notes: updates.notes.trim() || `${updates.category} expense`,
            }
          : e
      ),
    },
  };
}

export function deleteExpenseRecord(
  state: PGDataState,
  expenseId: string
): RepoResult {
  const existing = state.expenses.find((e) => e.id === expenseId);
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "Expense not found." };
  }
  return {
    ok: true,
    message: `Expense (${existing.category}) deleted.`,
    state: {
      ...state,
      expenses: state.expenses.filter((e) => e.id !== expenseId),
    },
  };
}

export function createComplaintRecord(
  state: PGDataState,
  input: {
    tenantId: string;
    category: string;
    description: string;
    priority: ComplaintPriority;
  }
): RepoResult {
  const tenant = state.tenants.find((t) => t.id === input.tenantId);
  if (!tenant) {
    return { ok: false, code: "NOT_FOUND", error: "Tenant not found." };
  }
  if (!input.description.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Complaint description is required.",
    };
  }

  const room = state.rooms.find((r) => r.id === tenant.roomId);
  const bed = state.beds.find((b) => b.id === tenant.bedId);

  const newCmp: Complaint = {
    id: nextId("cmp"),
    complaintCode: `CMP-${405 + state.complaints.length}`,
    tenantId: tenant.id,
    propertyId: tenant.propertyId,
    roomNumber: room?.roomNumber ?? "—",
    bedLabel: bed?.label ?? "—",
    category: input.category,
    description: input.description.trim(),
    priority: input.priority,
    createdDate: new Date().toISOString().slice(0, 10),
    status: "Open",
    timeline: [
      {
        timestamp: new Date().toISOString().slice(0, 10),
        status: "Open",
        note: "Complaint registered",
      },
    ],
  };

  return {
    ok: true,
    message: `Ticket ${newCmp.complaintCode} created.`,
    state: {
      ...state,
      complaints: [newCmp, ...state.complaints],
      notifications: [
        {
          id: nextId("n"),
          category: "Complaints",
          title: `New ${newCmp.category} Complaint`,
          description: `${tenant.fullName} reported: ${newCmp.description}`,
          timestamp: "Just now",
          read: false,
          propertyId: tenant.propertyId,
          tenantId: tenant.id,
        },
        ...state.notifications,
      ],
    },
  };
}

export function updateComplaintStatusRecord(
  state: PGDataState,
  complaintId: string,
  status: ComplaintStatus,
  resolutionNotes?: string,
  assignedStaff?: string
): RepoResult {
  const existing = state.complaints.find((c) => c.id === complaintId);
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "Complaint not found." };
  }
  const entry = {
    timestamp: new Date().toISOString().slice(0, 10),
    status,
    note: resolutionNotes?.trim() || `Status updated to ${status}`,
  };
  return {
    ok: true,
    message: `${existing.complaintCode} marked as ${status}.`,
    state: {
      ...state,
      complaints: state.complaints.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              status,
              assignedStaff: assignedStaff?.trim() || c.assignedStaff,
              resolutionNotes: resolutionNotes?.trim() || c.resolutionNotes,
              timeline: [...(c.timeline ?? []), entry],
            }
          : c
      ),
    },
  };
}

export function createEnquiryRecord(
  state: PGDataState,
  input: {
    prospectName: string;
    mobile: string;
    budget: number;
    preferredPropertyId: string;
    roomType: string;
    moveInDate: string;
    followUpDate: string;
    notes?: string;
  }
): RepoResult {
  if (!input.prospectName.trim() || !input.mobile.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Prospect name and mobile number are required.",
    };
  }
  const newEnq: Enquiry = {
    id: nextId("enq"),
    prospectName: input.prospectName.trim(),
    mobile: input.mobile.trim(),
    budget: Number.isFinite(input.budget) ? input.budget : 9000,
    preferredPropertyId: input.preferredPropertyId,
    roomType: input.roomType,
    moveInDate: input.moveInDate,
    followUpDate: input.followUpDate,
    status: "New",
    notes: input.notes?.trim() || undefined,
  };

  return {
    ok: true,
    message: `${newEnq.prospectName} added to your lead pipeline.`,
    state: {
      ...state,
      enquiries: [newEnq, ...state.enquiries],
      notifications: [
        {
          id: nextId("n"),
          category: "Enquiries",
          title: "New Enquiry Added",
          description: `${newEnq.prospectName} (${newEnq.roomType}) added to pipeline.`,
          timestamp: "Just now",
          read: false,
          propertyId: newEnq.preferredPropertyId,
        },
        ...state.notifications,
      ],
    },
  };
}

export function updateEnquiryStatusRecord(
  state: PGDataState,
  enquiryId: string,
  status: EnquiryStatus
): RepoResult {
  const existing = state.enquiries.find((e) => e.id === enquiryId);
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "Enquiry not found." };
  }
  return {
    ok: true,
    message: `${existing.prospectName} updated to ${status}.`,
    state: {
      ...state,
      enquiries: state.enquiries.map((e) =>
        e.id === enquiryId ? { ...e, status } : e
      ),
    },
  };
}

export function deleteEnquiryRecord(
  state: PGDataState,
  enquiryId: string
): RepoResult {
  const existing = state.enquiries.find((e) => e.id === enquiryId);
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "Enquiry not found." };
  }
  return {
    ok: true,
    message: `Enquiry for ${existing.prospectName} deleted.`,
    state: {
      ...state,
      enquiries: state.enquiries.filter((e) => e.id !== enquiryId),
    },
  };
}

export function createStaffRecord(
  state: PGDataState,
  input: Omit<StaffMember, "id">
): RepoResult {
  if (!input.name.trim() || !input.phone.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Staff name and phone are required.",
    };
  }
  const newStaff: StaffMember = { ...input, id: nextId("stf") };
  return {
    ok: true,
    message: `${newStaff.name} added to staff.`,
    state: {
      ...state,
      staff: [newStaff, ...state.staff],
    },
  };
}

export function updateStaffRecord(
  state: PGDataState,
  staffId: string,
  updates: Omit<StaffMember, "id">
): RepoResult {
  const existing = state.staff.find((s) => s.id === staffId);
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "Staff member not found." };
  }
  if (!updates.name.trim() || !updates.phone.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Staff name and phone are required.",
    };
  }
  return {
    ok: true,
    message: `${updates.name.trim()} updated.`,
    state: {
      ...state,
      staff: state.staff.map((s) =>
        s.id === staffId ? { ...updates, id: staffId } : s
      ),
    },
  };
}

export function toggleStaffActiveRecord(
  state: PGDataState,
  staffId: string
): RepoResult {
  const existing = state.staff.find((s) => s.id === staffId);
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "Staff member not found." };
  }
  return {
    ok: true,
    message: `${existing.name} marked ${existing.active ? "Inactive" : "Active"}.`,
    state: {
      ...state,
      staff: state.staff.map((s) =>
        s.id === staffId ? { ...s, active: !s.active } : s
      ),
    },
  };
}

export function createNoticeRecord(
  state: PGDataState,
  input: {
    propertyId: string | "all";
    title: string;
    message: string;
    category?: string;
    targetTenants?: string;
    publishDate?: string;
    expiryDate?: string;
    createdBy: string;
  }
): RepoResult {
  if (!input.title.trim() || !input.message.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Notice title and message are required.",
    };
  }
  const today = new Date().toISOString().slice(0, 10);
  const newNotice: Notice = {
    id: nextId("not"),
    propertyId: input.propertyId,
    title: input.title.trim(),
    message: input.message.trim(),
    category: input.category?.trim() || "General",
    targetTenants: input.targetTenants?.trim() || "All Tenants",
    publishDate: input.publishDate || today,
    expiryDate: input.expiryDate || undefined,
    status: "Active",
    createdAt: today,
    createdBy: input.createdBy,
  };
  return {
    ok: true,
    message: `"${newNotice.title}" published.`,
    state: {
      ...state,
      notices: [newNotice, ...state.notices],
    },
  };
}

export function toggleNoticeArchiveRecord(
  state: PGDataState,
  noticeId: string
): RepoResult {
  const existing = state.notices.find((n) => n.id === noticeId);
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "Notice not found." };
  }
  const nextStatus =
    (existing.status ?? "Active") === "Active" ? "Archived" : "Active";
  return {
    ok: true,
    message: `Notice "${existing.title}" marked ${nextStatus}.`,
    state: {
      ...state,
      notices: state.notices.map((n) =>
        n.id === noticeId ? { ...n, status: nextStatus } : n
      ),
    },
  };
}

export function createMaintenanceRecord(
  state: PGDataState,
  input: {
    propertyId: string;
    roomId?: string;
    bedId?: string;
    tenantId?: string;
    category: string;
    description: string;
    priority: ComplaintPriority;
    assignedTo?: string;
    estimatedCost?: number;
  }
): RepoResult {
  if (!state.properties.some((p) => p.id === input.propertyId)) {
    return { ok: false, code: "NOT_FOUND", error: "Property not found." };
  }
  if (!input.description.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Maintenance description is required.",
    };
  }
  const newReq: MaintenanceRequest = {
    id: nextId("mnt"),
    requestCode: `MNT-${201 + state.maintenanceRequests.length}`,
    propertyId: input.propertyId,
    roomId: input.roomId || undefined,
    bedId: input.bedId || undefined,
    tenantId: input.tenantId || undefined,
    category: input.category,
    description: input.description.trim(),
    priority: input.priority,
    assignedTo: input.assignedTo?.trim() || undefined,
    status: "Open",
    estimatedCost:
      input.estimatedCost !== undefined && input.estimatedCost >= 0
        ? input.estimatedCost
        : undefined,
    createdDate: new Date().toISOString().slice(0, 10),
  };
  return {
    ok: true,
    message: `Maintenance request ${newReq.requestCode} created.`,
    state: {
      ...state,
      maintenanceRequests: [newReq, ...state.maintenanceRequests],
    },
  };
}

export function updateMaintenanceRecord(
  state: PGDataState,
  requestId: string,
  updates: {
    status: MaintenanceStatus;
    assignedTo?: string;
    actualCost?: number;
    completionDate?: string;
  }
): RepoResult {
  const existing = state.maintenanceRequests.find((m) => m.id === requestId);
  if (!existing) {
    return {
      ok: false,
      code: "NOT_FOUND",
      error: "Maintenance request not found.",
    };
  }
  const completedDate =
    updates.status === "Completed"
      ? updates.completionDate || new Date().toISOString().slice(0, 10)
      : existing.completionDate;

  return {
    ok: true,
    message: `${existing.requestCode} updated to ${updates.status}.`,
    state: {
      ...state,
      maintenanceRequests: state.maintenanceRequests.map((m) =>
        m.id === requestId
          ? {
              ...m,
              status: updates.status,
              assignedTo: updates.assignedTo?.trim() || m.assignedTo,
              actualCost:
                updates.actualCost !== undefined && updates.actualCost >= 0
                  ? updates.actualCost
                  : m.actualCost,
              completionDate: completedDate,
            }
          : m
      ),
    },
  };
}

export function recordSecurityDepositRecord(
  state: PGDataState,
  input: {
    tenantId: string;
    amount: number;
    date: string;
    method: PaymentMethod;
    description?: string;
  }
): RepoResult {
  const tenant = state.tenants.find((t) => t.id === input.tenantId);
  if (!tenant) {
    return { ok: false, code: "NOT_FOUND", error: "Tenant not found." };
  }
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Deposit amount must be greater than 0.",
    };
  }

  const tx: DepositTransaction = {
    id: nextId("dep"),
    tenantId: tenant.id,
    propertyId: tenant.propertyId,
    type: "Received",
    amount: input.amount,
    date: input.date || new Date().toISOString().slice(0, 10),
    method: input.method,
    description: input.description?.trim() || "Security deposit received",
  };

  return {
    ok: true,
    message: `Security deposit of ₹${input.amount.toLocaleString(
      "en-IN"
    )} recorded for ${tenant.fullName}.`,
    state: {
      ...state,
      depositTransactions: [tx, ...state.depositTransactions],
      tenants: state.tenants.map((t) =>
        t.id === tenant.id
          ? { ...t, securityDeposit: t.securityDeposit + input.amount }
          : t
      ),
    },
  };
}

export function settleTenantDepositAndCheckoutRecord(
  state: PGDataState,
  input: {
    tenantId: string;
    settlementDate: string;
    deductions: SettlementDeduction[];
    refundMethod: PaymentMethod;
    checkoutReason?: string;
    notes?: string;
  }
): RepoResult {
  const tenant = state.tenants.find((t) => t.id === input.tenantId);
  if (!tenant) {
    return { ok: false, code: "NOT_FOUND", error: "Tenant not found." };
  }
  if (state.depositSettlements.some((s) => s.tenantId === tenant.id)) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `Security deposit for ${tenant.fullName} has already been settled.`,
    };
  }

  for (const d of input.deductions) {
    if (!d.reason.trim() || !Number.isFinite(d.amount) || d.amount <= 0) {
      return {
        ok: false,
        code: "VALIDATION",
        error: "Every deduction must have a reason and positive amount.",
      };
    }
  }

  const tenantDepositTxs = state.depositTransactions.filter(
    (tx) => tx.tenantId === tenant.id
  );
  const originalDeposit =
    tenantDepositTxs.length > 0
      ? Math.max(
          0,
          tenantDepositTxs.reduce(
            (sum, tx) =>
              tx.type === "Received" ? sum + tx.amount : sum - tx.amount,
            0
          )
        )
      : tenant.securityDeposit;

  const tenantRentRecords = state.rentRecords.filter(
    (r) => r.tenantId === tenant.id
  );
  const outstandingRent =
    tenantRentRecords.length > 0
      ? tenantRentRecords.reduce(
          (sum, r) => sum + Math.max(0, r.expectedAmount - r.paidAmount),
          0
        )
      : Math.max(0, tenant.monthlyRent - tenant.rentPaidThisMonth);

  const totalDeductions = input.deductions.reduce(
    (sum, d) => sum + d.amount,
    0
  );
  const net = originalDeposit - outstandingRent - totalDeductions;
  const refundableAmount = Math.max(0, net);
  const additionalPayable = Math.max(0, -net);
  const sDate = input.settlementDate || new Date().toISOString().slice(0, 10);

  const newTxs: DepositTransaction[] = [];
  if (outstandingRent > 0 && originalDeposit > 0) {
    newTxs.push({
      id: nextId("dep"),
      tenantId: tenant.id,
      propertyId: tenant.propertyId,
      type: "Deduction",
      amount: Math.min(originalDeposit, outstandingRent),
      date: sDate,
      method: input.refundMethod,
      description: "Outstanding rent adjusted at checkout settlement",
    });
  }
  for (const d of input.deductions) {
    newTxs.push({
      id: nextId("dep"),
      tenantId: tenant.id,
      propertyId: tenant.propertyId,
      type: "Deduction",
      amount: d.amount,
      date: sDate,
      method: input.refundMethod,
      description: d.reason.trim(),
    });
  }
  if (refundableAmount > 0) {
    newTxs.push({
      id: nextId("dep"),
      tenantId: tenant.id,
      propertyId: tenant.propertyId,
      type: "Refund",
      amount: refundableAmount,
      date: sDate,
      method: input.refundMethod,
      description: "Final security deposit refund at checkout",
      notes: input.notes?.trim() || undefined,
    });
  }

  const settlement: DepositSettlement = {
    id: nextId("settle"),
    tenantId: tenant.id,
    propertyId: tenant.propertyId,
    settlementDate: sDate,
    originalDeposit,
    outstandingRent,
    deductions: input.deductions,
    totalDeductions,
    refundableAmount,
    additionalPayable,
    refundPaidAmount: refundableAmount,
    refundMethod: input.refundMethod,
    notes: input.notes?.trim() || undefined,
  };

  let nextState: PGDataState = {
    ...state,
    depositTransactions: [...newTxs, ...state.depositTransactions],
    depositSettlements: [settlement, ...state.depositSettlements],
  };

  if (tenant.status !== "Checked Out") {
    const checkoutRes = checkoutTenantRecord(
      nextState,
      tenant.id,
      sDate,
      input.checkoutReason || "Deposit Settled & Checked Out",
      input.notes
    );
    if (checkoutRes.ok) {
      nextState = checkoutRes.state;
    }
  }

  return {
    ok: true,
    message:
      refundableAmount > 0
        ? `Settled! Refund of ₹${refundableAmount.toLocaleString(
            "en-IN"
          )} recorded for ${tenant.fullName}.`
        : additionalPayable > 0
        ? `Settled! Additional ₹${additionalPayable.toLocaleString(
            "en-IN"
          )} payable by ${tenant.fullName}.`
        : `Security deposit settled cleanly (₹0 balance) for ${tenant.fullName}.`,
    state: nextState,
  };
}

export function createRoomRecord(
  state: PGDataState,
  input: {
    propertyId: string;
    roomNumber: string;
    building?: string;
    floor: number;
    roomType: RoomType;
    sharingType: SharingType;
    totalBeds: number;
    monthlyRentPerBed: number;
    facilities?: string[];
  }
): RepoResult {
  const prop = state.properties.find((p) => p.id === input.propertyId);
  if (!prop) {
    return { ok: false, code: "NOT_FOUND", error: "Property not found." };
  }
  const propertyRooms = state.rooms.filter(
    (r) => r.propertyId === input.propertyId
  );
  if (!canAddAnotherRoom(state.planId, propertyRooms.length)) {
    const plan = SUBSCRIPTION_PLANS[state.planId];
    return {
      ok: false,
      code: "PLAN_LIMIT",
      error: `Your ${plan.name} plan supports up to ${plan.maxRoomsPerProperty} rooms per property.`,
    };
  }
  if (!input.roomNumber.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Room number is required.",
    };
  }
  if (!Number.isFinite(input.floor) || input.floor < 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Floor must be 0 (Ground) or higher.",
    };
  }
  if (!Number.isFinite(input.totalBeds) || input.totalBeds < 1 || input.totalBeds > 12) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Total beds must be between 1 and 12.",
    };
  }
  if (!Number.isFinite(input.monthlyRentPerBed) || input.monthlyRentPerBed <= 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Monthly rent per bed must be greater than 0.",
    };
  }

  const buildingNorm = (input.building ?? "").trim().toLowerCase();
  const duplicateRoom = propertyRooms.some(
    (r) =>
      r.roomNumber.toLowerCase() === input.roomNumber.trim().toLowerCase() &&
      (r.building ?? "").trim().toLowerCase() === buildingNorm
  );
  if (duplicateRoom) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `Room ${input.roomNumber.trim()} already exists in this property.`,
    };
  }

  const roomId = nextId("room");
  const bedCount = Math.floor(input.totalBeds);
  const newRoom: Room = {
    id: roomId,
    propertyId: input.propertyId,
    roomNumber: input.roomNumber.trim(),
    building: input.building?.trim() || undefined,
    floor: Math.floor(input.floor),
    roomType: input.roomType,
    sharingType: input.sharingType,
    totalBeds: bedCount,
    monthlyRentPerBed: input.monthlyRentPerBed,
    facilities: input.facilities ?? [],
    status: "Available",
  };

  const letters = "ABCDEFGHIJKL";
  const newBeds: Bed[] = Array.from({ length: bedCount }, (_, idx) => {
    const label = `Bed ${letters[idx] ?? idx + 1}`;
    return {
      id: nextId("bed"),
      bedCode: `${newRoom.roomNumber}-${letters[idx] ?? idx + 1}`,
      propertyId: input.propertyId,
      roomId,
      label,
      status: "Vacant",
      rent: input.monthlyRentPerBed,
    };
  });

  return {
    ok: true,
    message: `Room ${newRoom.roomNumber} created with ${bedCount} vacant bed(s).`,
    state: {
      ...state,
      rooms: [...state.rooms, newRoom],
      beds: [...state.beds, ...newBeds],
    },
  };
}

export function updateRoomRecord(
  state: PGDataState,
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
): RepoResult {
  const existing = state.rooms.find((r) => r.id === roomId);
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "Room not found." };
  }
  if (!updates.roomNumber.trim()) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Room number is required.",
    };
  }
  if (!Number.isFinite(updates.monthlyRentPerBed) || updates.monthlyRentPerBed <= 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Monthly rent per bed must be greater than 0.",
    };
  }

  return {
    ok: true,
    message: `Room ${updates.roomNumber.trim()} updated.`,
    state: {
      ...state,
      rooms: state.rooms.map((r) =>
        r.id === roomId
          ? {
              ...r,
              roomNumber: updates.roomNumber.trim(),
              building: updates.building?.trim() || undefined,
              floor: Math.floor(updates.floor),
              roomType: updates.roomType,
              sharingType: updates.sharingType,
              monthlyRentPerBed: updates.monthlyRentPerBed,
              facilities: updates.facilities ?? r.facilities,
              status: updates.status,
            }
          : r
      ),
    },
  };
}

export function deleteRoomRecord(
  state: PGDataState,
  roomId: string
): RepoResult {
  const room = state.rooms.find((r) => r.id === roomId);
  if (!room) {
    return { ok: false, code: "NOT_FOUND", error: "Room not found." };
  }
  const roomBeds = state.beds.filter((b) => b.roomId === roomId);
  const hasOccupiedOrReserved = roomBeds.some(
    (b) => b.status === "Occupied" || b.status === "Reserved" || Boolean(b.tenantId)
  );
  if (hasOccupiedOrReserved) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `Cannot delete Room ${room.roomNumber} while it has occupied or reserved beds.`,
    };
  }

  return {
    ok: true,
    message: `Room ${room.roomNumber} deleted.`,
    state: {
      ...state,
      rooms: state.rooms.filter((r) => r.id !== roomId),
      beds: state.beds.filter((b) => b.roomId !== roomId),
    },
  };
}

export function createBedRecord(
  state: PGDataState,
  input: {
    roomId: string;
    label: string;
    bedCode?: string;
    rent: number;
    status?: BedStatus;
  }
): RepoResult {
  const room = state.rooms.find((r) => r.id === input.roomId);
  if (!room) {
    return { ok: false, code: "NOT_FOUND", error: "Room not found." };
  }
  if (!input.label.trim()) {
    return { ok: false, code: "VALIDATION", error: "Bed label is required." };
  }
  if (!Number.isFinite(input.rent) || input.rent <= 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Bed rent must be greater than 0.",
    };
  }
  const roomBeds = state.beds.filter((b) => b.roomId === room.id);
  if (
    roomBeds.some(
      (b) => b.label.toLowerCase() === input.label.trim().toLowerCase()
    )
  ) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `${input.label.trim()} already exists in Room ${room.roomNumber}.`,
    };
  }

  const code = (input.bedCode?.trim() || `${room.roomNumber}-${input.label.trim()}`).toUpperCase();
  const propBeds = state.beds.filter((b) => b.propertyId === room.propertyId);
  if (propBeds.some((b) => (b.bedCode ?? "").toUpperCase() === code)) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `Bed identifier "${code}" is already used in this property.`,
    };
  }

  const newBed: Bed = {
    id: nextId("bed"),
    bedCode: code,
    propertyId: room.propertyId,
    roomId: room.id,
    label: input.label.trim(),
    status: input.status === "Maintenance" || input.status === "Reserved" ? input.status : "Vacant",
    rent: input.rent,
  };

  return {
    ok: true,
    message: `${newBed.label} added to Room ${room.roomNumber}.`,
    state: {
      ...state,
      beds: [...state.beds, newBed],
      rooms: state.rooms.map((r) =>
        r.id === room.id ? { ...r, totalBeds: r.totalBeds + 1 } : r
      ),
    },
  };
}

export function updateBedRecord(
  state: PGDataState,
  bedId: string,
  updates: {
    label: string;
    bedCode?: string;
    rent: number;
    status: BedStatus;
  }
): RepoResult {
  const bed = state.beds.find((b) => b.id === bedId);
  if (!bed) {
    return { ok: false, code: "NOT_FOUND", error: "Bed not found." };
  }
  if (!updates.label.trim()) {
    return { ok: false, code: "VALIDATION", error: "Bed label is required." };
  }
  if (!Number.isFinite(updates.rent) || updates.rent <= 0) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "Bed rent must be greater than 0.",
    };
  }

  const hasActiveTenant = state.tenants.some(
    (t) => t.bedId === bedId && t.status !== "Checked Out"
  );
  if (hasActiveTenant && updates.status !== "Occupied") {
    return {
      ok: false,
      code: "CONFLICT",
      error: "Cannot change status while an active tenant is assigned. Check out the tenant first.",
    };
  }
  if (!hasActiveTenant && updates.status === "Occupied") {
    return {
      ok: false,
      code: "CONFLICT",
      error: "Assign a tenant from Tenants module to mark a bed Occupied.",
    };
  }

  return {
    ok: true,
    message: `${updates.label.trim()} updated.`,
    state: {
      ...state,
      beds: state.beds.map((b) =>
        b.id === bedId
          ? {
              ...b,
              label: updates.label.trim(),
              bedCode: updates.bedCode?.trim() || b.bedCode,
              rent: updates.rent,
              status: updates.status,
            }
          : b
      ),
    },
  };
}

export function deleteBedRecord(
  state: PGDataState,
  bedId: string
): RepoResult {
  const bed = state.beds.find((b) => b.id === bedId);
  if (!bed) {
    return { ok: false, code: "NOT_FOUND", error: "Bed not found." };
  }
  if (bed.status === "Occupied" || Boolean(bed.tenantId)) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `Cannot delete ${bed.label} because it is ${bed.status}.`,
    };
  }

  return {
    ok: true,
    message: `${bed.label} deleted.`,
    state: {
      ...state,
      beds: state.beds.filter((b) => b.id !== bedId),
      rooms: state.rooms.map((r) =>
        r.id === bed.roomId
          ? { ...r, totalBeds: Math.max(0, r.totalBeds - 1) }
          : r
      ),
    },
  };
}
