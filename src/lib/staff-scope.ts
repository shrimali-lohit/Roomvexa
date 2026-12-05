import type {
  NotificationItem,
  Property,
  StaffMember,
  UserRole,
} from "@/types/pg";

export interface StaffScopeInput {
  role: UserRole;
  demoStaffId: string;
  staff: StaffMember[];
  properties: Property[];
}

export interface StaffScopeResult {
  isStaff: boolean;
  isUnrestricted: boolean;
  activeStaff: StaffMember | null;
  assignedPropertyIds: string[];
  scopedProperties: Property[];
  isPropertyAssigned: (propertyId: string | null | undefined) => boolean;
  filterByAssignedProperty: <T>(
    items: T[],
    getPropertyId: (item: T) => string | null | undefined
  ) => T[];
}

/**
 * Resolves demo-mode Staff property scope from PGStore state.
 * - Owner: unrestricted across all properties.
 * - Staff: strictly restricted to active StaffMember's assignedPropertyIds.
 *   Inactive or missing staff, or empty assignments, resolve to zero properties.
 * - Note: Demo UI scope only; not backend authorization.
 */
export function resolveStaffScope({
  role,
  demoStaffId,
  staff,
  properties,
}: StaffScopeInput): StaffScopeResult {
  const isStaff = role === "staff";
  const isUnrestricted = role === "owner";

  if (!isStaff) {
    return {
      isStaff: false,
      isUnrestricted,
      activeStaff: null,
      assignedPropertyIds: [],
      scopedProperties: properties,
      isPropertyAssigned: () => true,
      filterByAssignedProperty: <T,>(items: T[]) => items,
    };
  }

  const activeStaff = staff.find((s) => s.id === demoStaffId) ?? null;
  const rawAssignedIds =
    activeStaff && activeStaff.active ? activeStaff.assignedPropertyIds : [];
  const validPropertyIds = new Set(properties.map((p) => p.id));
  const assignedPropertyIds = rawAssignedIds.filter((id) =>
    validPropertyIds.has(id)
  );
  const assignedSet = new Set(assignedPropertyIds);
  const scopedProperties = properties.filter((p) => assignedSet.has(p.id));

  const isPropertyAssigned = (propertyId: string | null | undefined): boolean =>
    Boolean(propertyId && assignedSet.has(propertyId));

  const filterByAssignedProperty = <T,>(
    items: T[],
    getPropertyId: (item: T) => string | null | undefined
  ): T[] => items.filter((item) => isPropertyAssigned(getPropertyId(item)));

  return {
    isStaff: true,
    isUnrestricted: false,
    activeStaff,
    assignedPropertyIds,
    scopedProperties,
    isPropertyAssigned,
    filterByAssignedProperty,
  };
}

/**
 * Filters notifications by active role and property/tenant metadata.
 * Unclassified notifications (missing propertyId or tenantId) are hidden from
 * Staff and Tenant, and preserved for Owner.
 */
export function filterNotificationsForRole({
  notifications,
  role,
  staffScope,
  activeTenantId,
}: {
  notifications: NotificationItem[];
  role: UserRole;
  staffScope: StaffScopeResult;
  activeTenantId?: string | null;
}): NotificationItem[] {
  if (role === "owner") {
    return notifications;
  }
  if (role === "staff") {
    return notifications.filter((n) =>
      staffScope.isPropertyAssigned(n.propertyId)
    );
  }
  if (role === "tenant") {
    if (!activeTenantId) return [];
    return notifications.filter((n) => n.tenantId === activeTenantId);
  }
  return [];
}
