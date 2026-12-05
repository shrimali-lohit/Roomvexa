"use client";

import React, { useState } from "react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { isValidPhoneIN } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

function CheckInForm({ onClose }: { onClose: () => void }) {
  const {
    role,
    demoStaffId,
    staff,
    properties,
    rooms,
    beds,
    tenants,
    addTenant,
    checkInExistingTenant,
  } = usePGStore();

  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });
  const scopedProperties = staffScope.scopedProperties;
  const scopedRooms = staffScope.filterByAssignedProperty(
    rooms,
    (r) => r.propertyId
  );
  const scopedBeds = staffScope.filterByAssignedProperty(
    beds,
    (b) => b.propertyId
  );
  const scopedTenants = staffScope.filterByAssignedProperty(
    tenants,
    (t) => t.propertyId
  );

  const initialPropId = scopedProperties[0]?.id ?? "";
  const initialRoom = scopedRooms.find((r) => r.propertyId === initialPropId);
  const initialBed = scopedBeds.find(
    (b) => b.roomId === initialRoom?.id && b.status === "Vacant"
  );
  const eligibleExistingTenants = scopedTenants.filter(
    (t) => t.status === "Upcoming" || t.status === "Checked Out"
  );

  const [propertyId, setPropertyId] = useState(initialPropId);
  const [roomId, setRoomId] = useState(initialRoom?.id ?? "");
  const [bedId, setBedId] = useState(initialBed?.id ?? "");
  const [checkInDate, setCheckInDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [expectedCheckOut, setExpectedCheckOut] = useState("");
  const [monthlyRent, setMonthlyRent] = useState(
    initialBed ? String(initialBed.rent) : "9000"
  );
  const [securityDeposit, setSecurityDeposit] = useState(
    initialBed ? String(initialBed.rent * 2) : "18000"
  );

  const [tenantMode, setTenantMode] = useState<"new" | "existing">("new");
  const [existingTenantId, setExistingTenantId] = useState(
    eligibleExistingTenants[0]?.id ?? ""
  );

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [emergencyPhone, setEmergencyPhone] = useState("+91 ");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const effectivePropertyId = scopedProperties.some((p) => p.id === propertyId)
    ? propertyId
    : scopedProperties[0]?.id ?? "";
  const propRooms = scopedRooms.filter(
    (r) => r.propertyId === effectivePropertyId
  );
  const effectiveRoomId = propRooms.some((r) => r.id === roomId)
    ? roomId
    : propRooms[0]?.id ?? "";
  const vacantBedsInRoom = scopedBeds.filter(
    (b) => b.roomId === effectiveRoomId && b.status === "Vacant"
  );
  const effectiveBedId = vacantBedsInRoom.some((b) => b.id === bedId)
    ? bedId
    : vacantBedsInRoom[0]?.id ?? "";
  const effectiveExistingTenantId = eligibleExistingTenants.some(
    (t) => t.id === existingTenantId
  )
    ? existingTenantId
    : eligibleExistingTenants[0]?.id ?? "";

  const handlePropertyChange = (nextPropId: string) => {
    if (!staffScope.isPropertyAssigned(nextPropId)) return;
    setPropertyId(nextPropId);
    const nextRoom = scopedRooms.find((r) => r.propertyId === nextPropId);
    setRoomId(nextRoom?.id ?? "");
    const nextBed = scopedBeds.find(
      (b) => b.roomId === nextRoom?.id && b.status === "Vacant"
    );
    setBedId(nextBed?.id ?? "");
    if (nextBed) {
      setMonthlyRent(String(nextBed.rent));
      setSecurityDeposit(String(nextBed.rent * 2));
    }
  };

  const handleRoomChange = (nextRoomId: string) => {
    setRoomId(nextRoomId);
    const nextBed = scopedBeds.find(
      (b) => b.roomId === nextRoomId && b.status === "Vacant"
    );
    setBedId(nextBed?.id ?? "");
    if (nextBed) {
      setMonthlyRent(String(nextBed.rent));
      setSecurityDeposit(String(nextBed.rent * 2));
    }
  };

  const handleBedChange = (nextBedId: string) => {
    setBedId(nextBedId);
    const bed = scopedBeds.find((b) => b.id === nextBedId);
    if (bed) {
      setMonthlyRent(String(bed.rent));
      setSecurityDeposit(String(bed.rent * 2));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (
      !effectivePropertyId ||
      !staffScope.isPropertyAssigned(effectivePropertyId) ||
      !effectiveBedId
    ) {
      setError("Please select a vacant bed in an assigned property.");
      return;
    }

    setSubmitting(true);
    let ok = false;

    if (tenantMode === "existing") {
      if (!effectiveExistingTenantId) {
        setError("Please select a registered tenant.");
        setSubmitting(false);
        return;
      }
      ok = checkInExistingTenant({
        tenantId: effectiveExistingTenantId,
        bedId: effectiveBedId,
        checkInDate,
        expectedCheckOutDate: expectedCheckOut || undefined,
        monthlyRent: Number(monthlyRent),
        securityDeposit: Number(securityDeposit),
      });
    } else {
      if (!fullName.trim() || !isValidPhoneIN(phone)) {
        setError("Enter tenant full name and a valid 10-digit mobile number.");
        setSubmitting(false);
        return;
      }
      ok = addTenant({
        fullName,
        phone,
        emergencyContact: emergencyPhone,
        emergencyContactPhone: emergencyPhone,
        propertyId: effectivePropertyId,
        roomId: effectiveRoomId,
        bedId: effectiveBedId,
        checkInDate,
        expectedCheckOutDate: expectedCheckOut || undefined,
        monthlyRent: Number(monthlyRent),
        securityDeposit: Number(securityDeposit),
        dueDay: 5,
      });
    }

    setSubmitting(false);
    if (ok) onClose();
  };

  return (
    <form className="space-y-3.5" onSubmit={handleSubmit}>
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="1. Select Property" required>
            <Select
              value={effectivePropertyId}
              onChange={(e) => handlePropertyChange(e.target.value)}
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

          <FormField label="2. Select Room" required>
            <Select
              value={effectiveRoomId}
              onChange={(e) => handleRoomChange(e.target.value)}
            >
              {propRooms.length === 0 ? (
                <option value="">No rooms available</option>
              ) : (
                propRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    Room {r.roomNumber} ({r.roomType} • {r.sharingType})
                  </option>
                ))
              )}
            </Select>
          </FormField>
        </div>

        <FormField label="3. Select Vacant Bed (Vacant beds only)" required>
          <Select
            value={effectiveBedId}
            onChange={(e) => handleBedChange(e.target.value)}
          >
            {vacantBedsInRoom.length === 0 ? (
              <option value="">No vacant beds in this room</option>
            ) : (
              vacantBedsInRoom.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label} ({b.bedCode ?? "Vacant"}) • ₹{b.rent}/mo
                </option>
              ))
            )}
          </Select>
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="4. Check-In Date" required>
            <Input
              type="date"
              value={checkInDate}
              onChange={(e) => setCheckInDate(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Expected Checkout (Optional)">
            <Input
              type="date"
              value={expectedCheckOut}
              onChange={(e) => setExpectedCheckOut(e.target.value)}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Monthly Rent (₹)" required>
            <Input
              type="number"
              min={1}
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Security Deposit (₹)">
            <Input
              type="number"
              min={0}
              value={securityDeposit}
              onChange={(e) => setSecurityDeposit(e.target.value)}
            />
          </FormField>
        </div>

        {/* New vs Existing Tenant */}
        <div className="border-t border-slate-100 pt-3 space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTenantMode("new")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                tenantMode === "new"
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              New Tenant
            </button>
            <button
              type="button"
              onClick={() => setTenantMode("existing")}
              disabled={eligibleExistingTenants.length === 0}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-50 ${
                tenantMode === "existing"
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              Existing Registered ({eligibleExistingTenants.length})
            </button>
          </div>

          {tenantMode === "existing" ? (
            <FormField label="Select Registered Tenant" required>
              <Select
                value={effectiveExistingTenantId}
                onChange={(e) => setExistingTenantId(e.target.value)}
              >
                {eligibleExistingTenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName} ({t.tenantCode} • {t.status})
                  </option>
                ))}
              </Select>
            </FormField>
          ) : (
            <div className="space-y-3">
              <FormField label="Tenant Full Name" required>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rohan Verma"
                  required
                />
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Mobile Number" required>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </FormField>
                <FormField label="Emergency Contact">
                  <Input
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                  />
                </FormField>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting || !bedId}>
            Confirm Check-In
          </Button>
        </div>
      </form>
  );
}

export function CheckInModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tenant Check-In Workflow"
      description="Select property, room, and an available vacant bed"
    >
      {open && <CheckInForm onClose={onClose} />}
    </Modal>
  );
}
