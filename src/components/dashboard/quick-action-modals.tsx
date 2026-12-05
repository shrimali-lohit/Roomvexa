"use client";

import React, { useState } from "react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { getTenantBalance } from "@/lib/utils";
import { ExpenseCategory, PaymentMethod, PropertyType } from "@/types/pg";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

export type QuickActionType =
  | null
  | "add_tenant"
  | "collect_rent"
  | "add_expense"
  | "add_property"
  | "add_enquiry"
  | "create_notice";

export function QuickActionModals({
  activeAction,
  preselectedTenantId,
  onClose,
}: {
  activeAction: QuickActionType;
  preselectedTenantId?: string;
  onClose: () => void;
}) {
  const {
    role,
    demoStaffId,
    staff,
    properties,
    rooms,
    beds,
    tenants,
    addTenant,
    collectRent,
    addExpense,
    addProperty,
    addEnquiry,
    createNotice,
  } = usePGStore();

  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });
  const canManageOwnerActions = role === "owner";
  const scopedProperties = staffScope.scopedProperties;
  const scopedBeds = staffScope.filterByAssignedProperty(
    beds,
    (b) => b.propertyId
  );
  const scopedTenants = staffScope.filterByAssignedProperty(
    tenants,
    (t) => t.propertyId
  );

  // Add Tenant state
  const vacantBeds = scopedBeds.filter((b) => b.status === "Vacant");
  const [tName, setTName] = useState("");
  const [tPhone, setTPhone] = useState("+91 ");
  const [tEmergency, setTEmergency] = useState("+91 ");
  const [tBedId, setTBedId] = useState(vacantBeds[0]?.id ?? "");
  const effectiveBedId = vacantBeds.some((b) => b.id === tBedId)
    ? tBedId
    : vacantBeds[0]?.id ?? "";
  const [tDeposit, setTDeposit] = useState("18000");
  const [tDueDay, setTDueDay] = useState("5");
  const [tError, setTError] = useState("");

  // Collect Rent state
  const activeScopedTenants = scopedTenants.filter(
    (t) => t.status !== "Checked Out"
  );
  const pendingTenants = activeScopedTenants.filter(
    (t) => getTenantBalance(t) > 0
  );
  const defaultTenantId =
    preselectedTenantId ||
    pendingTenants[0]?.id ||
    activeScopedTenants[0]?.id ||
    "";
  const [rTenantId, setRTenantId] = useState(defaultTenantId);
  const effectiveTenantId =
    preselectedTenantId &&
    activeScopedTenants.some((t) => t.id === preselectedTenantId)
      ? preselectedTenantId
      : activeScopedTenants.some((t) => t.id === rTenantId)
      ? rTenantId
      : pendingTenants[0]?.id ?? activeScopedTenants[0]?.id ?? "";
  const selectedRentTenant = activeScopedTenants.find(
    (t) => t.id === effectiveTenantId
  );
  const [rAmount, setRAmount] = useState("");
  const [rMethod, setRMethod] = useState<PaymentMethod>("UPI");
  const [rDate, setRDate] = useState("2026-11-26");
  const [rRef, setRRef] = useState("");
  const [rNotes, setRNotes] = useState("");

  // Add Expense state
  const [ePropId, setEPropId] = useState(scopedProperties[0]?.id ?? "");
  const effectiveExpensePropId = scopedProperties.some((p) => p.id === ePropId)
    ? ePropId
    : scopedProperties[0]?.id ?? "";
  const [eCategory, setECategory] = useState<ExpenseCategory>("Electricity");
  const [eAmount, setEAmount] = useState("");
  const [eDate, setEDate] = useState("2026-11-26");
  const [eMode, setEMode] = useState<PaymentMethod>("UPI");
  const [eNotes, setENotes] = useState("");
  const [eError, setEError] = useState("");

  // Add Property state
  const [pName, setPName] = useState("");
  const [pAddress, setPAddress] = useState("");
  const [pCity, setPCity] = useState("Bengaluru");
  const [pType, setPType] = useState<PropertyType>("Men's PG");
  const [pFloors, setPFloors] = useState("3");
  const [pManager, setPManager] = useState("");
  const [pPhone, setPPhone] = useState("+91 ");

  // Add Enquiry state
  const [qName, setQName] = useState("");
  const [qMobile, setQMobile] = useState("+91 ");
  const [qBudget, setQBudget] = useState("9000");
  const [qPropId, setQPropId] = useState(scopedProperties[0]?.id ?? "");
  const effectiveEnquiryPropId = scopedProperties.some((p) => p.id === qPropId)
    ? qPropId
    : scopedProperties[0]?.id ?? "";
  const [qRoomType, setQRoomType] = useState("2-Sharing Non-AC");
  const [qMoveIn, setQMoveIn] = useState("2026-12-01");
  const [qFollowUp, setQFollowUp] = useState("2026-11-28");
  const [qNotes, setQNotes] = useState("");

  // Create Notice state
  const [nPropId, setNPropId] = useState<string>(
    staffScope.isStaff ? scopedProperties[0]?.id ?? "" : "all"
  );
  const effectiveNoticePropId = staffScope.isStaff
    ? scopedProperties.some((p) => p.id === nPropId)
      ? nPropId
      : scopedProperties[0]?.id ?? ""
    : nPropId;
  const [nTitle, setNTitle] = useState("");
  const [nMessage, setNMessage] = useState("");

  return (
    <>
      {/* 1. Add Tenant */}
      <Modal
        open={activeAction === "add_tenant"}
        onClose={onClose}
        title="Add New Tenant"
        description="Assign a tenant to an available vacant bed"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const bed = vacantBeds.find((b) => b.id === effectiveBedId);
            if (!tName.trim() || !bed || !staffScope.isPropertyAssigned(bed.propertyId)) {
              setTError("Please enter tenant name and select a vacant bed.");
              return;
            }
            addTenant({
              fullName: tName.trim(),
              phone: tPhone.trim(),
              emergencyContact: tEmergency.trim(),
              propertyId: bed.propertyId,
              roomId: bed.roomId,
              bedId: bed.id,
              monthlyRent: bed.rent,
              securityDeposit: Number(tDeposit) || bed.rent * 2,
              dueDay: Number(tDueDay) || 5,
            });
            setTName("");
            setTError("");
            onClose();
          }}
        >
          {tError && <p className="text-xs text-red-600">{tError}</p>}
          <FormField label="Full Name" required>
            <Input
              value={tName}
              onChange={(e) => setTName(e.target.value)}
              placeholder="e.g. Vivek Sharma"
              required
            />
          </FormField>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Mobile Number" required>
              <Input
                value={tPhone}
                onChange={(e) => setTPhone(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Emergency Contact" required>
              <Input
                value={tEmergency}
                onChange={(e) => setTEmergency(e.target.value)}
                required
              />
            </FormField>
          </div>
          <FormField label="Select Vacant Bed" required>
            <Select value={effectiveBedId} onChange={(e) => setTBedId(e.target.value)}>
              {vacantBeds.length === 0 ? (
                <option value="">No vacant beds available</option>
              ) : (
                vacantBeds.map((b) => {
                  const prop = properties.find((p) => p.id === b.propertyId);
                  const room = rooms.find((r) => r.id === b.roomId);
                  return (
                    <option key={b.id} value={b.id}>
                      {prop?.name} — Room {room?.roomNumber} ({b.label}) • ₹{b.rent}/mo
                    </option>
                  );
                })
              )}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Security Deposit (₹)">
              <Input
                type="number"
                value={tDeposit}
                onChange={(e) => setTDeposit(e.target.value)}
              />
            </FormField>
            <FormField label="Rent Due Day">
              <Input
                type="number"
                min={1}
                max={28}
                value={tDueDay}
                onChange={(e) => setTDueDay(e.target.value)}
              />
            </FormField>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={vacantBeds.length === 0}>
              Save Tenant
            </Button>
          </div>
        </form>
      </Modal>

      {/* 2. Collect Rent */}
      <Modal
        open={activeAction === "collect_rent"}
        onClose={onClose}
        title="Collect Rent"
        description="Record Cash, UPI, or Bank Transfer rent payment"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const amt =
              Number(rAmount) ||
              (selectedRentTenant ? getTenantBalance(selectedRentTenant) : 0);
            if (!effectiveTenantId || amt <= 0) return;
            const ok = collectRent({
              tenantId: effectiveTenantId,
              amount: amt,
              method: rMethod,
              date: rDate,
              referenceNumber: rRef.trim() || undefined,
              notes: rNotes.trim() || undefined,
            });
            if (ok) {
              setRAmount("");
              setRRef("");
              setRNotes("");
              onClose();
            }
          }}
        >
          <FormField label="Tenant" required>
            <Select
              value={effectiveTenantId}
              onChange={(e) => setRTenantId(e.target.value)}
            >
              {activeScopedTenants.length === 0 ? (
                <option value="">No active tenants available</option>
              ) : (
                activeScopedTenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName} (Due: ₹{getTenantBalance(t).toLocaleString("en-IN")})
                  </option>
                ))
              )}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Amount (₹)" required>
              <Input
                type="number"
                min={1}
                placeholder={
                  selectedRentTenant
                    ? String(getTenantBalance(selectedRentTenant) || selectedRentTenant.monthlyRent)
                    : "9500"
                }
                value={rAmount}
                onChange={(e) => setRAmount(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Payment Method" required>
              <Select
                value={rMethod}
                onChange={(e) => setRMethod(e.target.value as PaymentMethod)}
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Other">Other</option>
              </Select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Payment Date" required>
              <Input
                type="date"
                value={rDate}
                onChange={(e) => setRDate(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Reference No. (Optional)">
              <Input
                value={rRef}
                onChange={(e) => setRRef(e.target.value)}
                placeholder="UPI / UTR ref"
              />
            </FormField>
          </div>
          <FormField label="Notes (Optional)">
            <Input
              value={rNotes}
              onChange={(e) => setRNotes(e.target.value)}
              placeholder="e.g. GPay ref / partial rent"
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Record Payment</Button>
          </div>
        </form>
      </Modal>

      {/* 3. Add Expense */}
      <Modal
        open={activeAction === "add_expense"}
        onClose={onClose}
        title={canManageOwnerActions ? "Add Expense" : "Access Restricted"}
        description={
          canManageOwnerActions
            ? "Log property operational costs"
            : "Owner permission required"
        }
      >
        {!canManageOwnerActions ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Only the PG Owner can log property expenses in Demo Mode.
            </p>
            <div className="flex justify-end">
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              setEError("");
              if (
                !effectiveExpensePropId ||
                !scopedProperties.some((p) => p.id === effectiveExpensePropId) ||
                !staffScope.isPropertyAssigned(effectiveExpensePropId)
              ) {
                setEError("Please select a valid assigned property.");
                return;
              }
              if (!eAmount || Number(eAmount) <= 0) return;
              addExpense({
                propertyId: effectiveExpensePropId,
                category: eCategory,
                amount: Number(eAmount),
                date: eDate,
                paymentMode: eMode,
                notes: eNotes.trim() || `${eCategory} expense`,
              });
              setEAmount("");
              setENotes("");
              onClose();
            }}
          >
            {eError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {eError}
              </p>
            )}
            <FormField label="Property" required>
              <Select
                value={effectiveExpensePropId}
                onChange={(e) => setEPropId(e.target.value)}
                disabled={scopedProperties.length === 0}
              >
                {scopedProperties.length === 0 ? (
                  <option value="">No assigned properties</option>
                ) : (
                  scopedProperties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))
                )}
              </Select>
            </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Category" required>
              <Select
                value={eCategory}
                onChange={(e) => setECategory(e.target.value as ExpenseCategory)}
              >
                {[
                  "Electricity",
                  "Water",
                  "Wi-Fi",
                  "Food",
                  "Maintenance",
                  "Cleaning",
                  "Staff Salary",
                  "Repairs",
                  "Other",
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Amount (₹)" required>
              <Input
                type="number"
                min={1}
                value={eAmount}
                onChange={(e) => setEAmount(e.target.value)}
                placeholder="2500"
                required
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Date" required>
              <Input
                type="date"
                value={eDate}
                onChange={(e) => setEDate(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Payment Mode" required>
              <Select
                value={eMode}
                onChange={(e) => setEMode(e.target.value as PaymentMethod)}
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Other">Other</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Notes">
            <Input
              value={eNotes}
              onChange={(e) => setENotes(e.target.value)}
              placeholder="e.g. BESCOM meter reading"
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save Expense</Button>
          </div>
          </form>
        )}
      </Modal>

      {/* 4. Add Property */}
      <Modal
        open={activeAction === "add_property"}
        onClose={onClose}
        title={canManageOwnerActions ? "Add PG Property" : "Access Restricted"}
        description={
          canManageOwnerActions
            ? "Checked against your subscription property limit"
            : "Owner permission required"
        }
      >
        {!canManageOwnerActions ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Only the PG Owner can add new PG properties in Demo Mode.
            </p>
            <div className="flex justify-end">
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!canManageOwnerActions) return;
              if (!pName.trim()) return;
              const ok = addProperty({
                name: pName.trim(),
                address: pAddress.trim(),
                city: pCity.trim(),
                type: pType,
                totalFloors: Number(pFloors) || 2,
                managerName: pManager.trim(),
                managerPhone: pPhone.trim(),
              });
              if (ok) {
                setPName("");
                setPAddress("");
              }
              onClose();
            }}
          >
          <FormField label="Property Name" required>
            <Input
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="e.g. Annapurna Executive PG"
              required
            />
          </FormField>
          <FormField label="Address" required>
            <Input
              value={pAddress}
              onChange={(e) => setPAddress(e.target.value)}
              placeholder="Street, Area"
              required
            />
          </FormField>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="City" required>
              <Input
                value={pCity}
                onChange={(e) => setPCity(e.target.value)}
                required
              />
            </FormField>
            <FormField label="PG Type" required>
              <Select
                value={pType}
                onChange={(e) => setPType(e.target.value as PropertyType)}
              >
                <option value="Men's PG">Men&apos;s PG</option>
                <option value="Ladies PG">Ladies PG</option>
                <option value="Co-living PG">Co-living PG</option>
              </Select>
            </FormField>
            <FormField label="Floors">
              <Input
                type="number"
                min={1}
                value={pFloors}
                onChange={(e) => setPFloors(e.target.value)}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Manager / Caretaker">
              <Input
                value={pManager}
                onChange={(e) => setPManager(e.target.value)}
                placeholder="Name"
              />
            </FormField>
            <FormField label="Manager Phone">
              <Input
                value={pPhone}
                onChange={(e) => setPPhone(e.target.value)}
              />
            </FormField>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add Property</Button>
          </div>
          </form>
        )}
      </Modal>

      {/* 5. Add Enquiry */}
      <Modal
        open={activeAction === "add_enquiry"}
        onClose={onClose}
        title="Add Enquiry / Lead"
        description="Track prospective PG tenants"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!qName.trim() || !effectiveEnquiryPropId) return;
            addEnquiry({
              prospectName: qName.trim(),
              mobile: qMobile.trim(),
              budget: Number(qBudget) || 9000,
              preferredPropertyId: effectiveEnquiryPropId,
              roomType: qRoomType,
              moveInDate: qMoveIn,
              followUpDate: qFollowUp,
              notes: qNotes.trim() || undefined,
            });
            setQName("");
            setQNotes("");
            onClose();
          }}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Prospect Name" required>
              <Input
                value={qName}
                onChange={(e) => setQName(e.target.value)}
                placeholder="e.g. Varun Reddy"
                required
              />
            </FormField>
            <FormField label="Mobile Number" required>
              <Input
                value={qMobile}
                onChange={(e) => setQMobile(e.target.value)}
                required
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Preferred PG">
              <Select
                value={effectiveEnquiryPropId}
                onChange={(e) => setQPropId(e.target.value)}
              >
                {scopedProperties.length === 0 ? (
                  <option value="">No assigned properties</option>
                ) : (
                  scopedProperties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))
                )}
              </Select>
            </FormField>
            <FormField label="Monthly Budget (₹)">
              <Input
                type="number"
                value={qBudget}
                onChange={(e) => setQBudget(e.target.value)}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Room Type">
              <Input
                value={qRoomType}
                onChange={(e) => setQRoomType(e.target.value)}
              />
            </FormField>
            <FormField label="Move-in Date">
              <Input
                type="date"
                value={qMoveIn}
                onChange={(e) => setQMoveIn(e.target.value)}
              />
            </FormField>
            <FormField label="Follow-up">
              <Input
                type="date"
                value={qFollowUp}
                onChange={(e) => setQFollowUp(e.target.value)}
              />
            </FormField>
          </div>
          <FormField label="Notes">
            <Input
              value={qNotes}
              onChange={(e) => setQNotes(e.target.value)}
              placeholder="Preferred sharing, office location..."
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save Enquiry</Button>
          </div>
        </form>
      </Modal>

      {/* 6. Create Notice */}
      <Modal
        open={activeAction === "create_notice"}
        onClose={onClose}
        title="Create PG Notice"
        description="Publish an announcement to tenants"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!nTitle.trim() || !nMessage.trim() || !effectiveNoticePropId) return;
            createNotice({
              propertyId: effectiveNoticePropId,
              title: nTitle.trim(),
              message: nMessage.trim(),
            });
            setNTitle("");
            setNMessage("");
            onClose();
          }}
        >
          <FormField label="Target Property">
            <Select
              value={effectiveNoticePropId}
              onChange={(e) => setNPropId(e.target.value)}
            >
              {!staffScope.isStaff && (
                <option value="all">All Properties</option>
              )}
              {scopedProperties.length === 0 ? (
                <option value="">No assigned properties</option>
              ) : (
                scopedProperties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))
              )}
            </Select>
          </FormField>
          <FormField label="Notice Title" required>
            <Input
              value={nTitle}
              onChange={(e) => setNTitle(e.target.value)}
              placeholder="e.g. Terrace Gate Timing Update"
              required
            />
          </FormField>
          <FormField label="Message" required>
            <Textarea
              value={nMessage}
              onChange={(e) => setNMessage(e.target.value)}
              placeholder="Write clear instructions for tenants..."
              required
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Publish Notice</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
