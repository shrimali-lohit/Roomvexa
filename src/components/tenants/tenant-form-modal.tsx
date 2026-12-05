"use client";

import React, { useState } from "react";
import { usePGStore } from "@/context/pg-store";
import { resolveStaffScope } from "@/lib/staff-scope";
import { isValidEmail, isValidPhoneIN } from "@/lib/utils";
import {
  IdentityDocType,
  Tenant,
  TenantGender,
  TenantStatus,
} from "@/types/pg";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

function TenantForm({
  onClose,
  editingTenant,
  prefill,
  onSuccess,
}: {
  onClose: () => void;
  editingTenant?: Tenant | null;
  prefill?: {
    fullName?: string;
    phone?: string;
    propertyId?: string;
    notes?: string;
  } | null;
  onSuccess?: () => void;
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
    updateTenant,
  } = usePGStore();

  const staffScope = resolveStaffScope({
    role,
    demoStaffId,
    staff,
    properties,
  });

  const scopedBeds = staffScope.filterByAssignedProperty(
    beds,
    (b) => b.propertyId
  );
  const vacantBeds = scopedBeds.filter((b) => b.status === "Vacant");
  const preferredVacant =
    prefill?.propertyId && staffScope.isPropertyAssigned(prefill.propertyId)
      ? vacantBeds.find((b) => b.propertyId === prefill.propertyId) ??
        vacantBeds[0]
      : vacantBeds[0];
  const firstVacant = preferredVacant;

  // 1. Personal
  const [fullName, setFullName] = useState(
    editingTenant?.fullName ?? prefill?.fullName ?? ""
  );
  const [tenantCode, setTenantCode] = useState(
    editingTenant?.tenantCode ?? `PG-${1010 + tenants.length}`
  );
  const [gender, setGender] = useState<TenantGender>(
    editingTenant?.gender ?? "Male"
  );
  const [dateOfBirth, setDateOfBirth] = useState(
    editingTenant?.dateOfBirth ?? ""
  );

  // 2. Contact
  const [phone, setPhone] = useState(
    editingTenant?.phone ?? prefill?.phone ?? "+91 "
  );
  const [alternatePhone, setAlternatePhone] = useState(
    editingTenant?.alternatePhone ?? ""
  );
  const [email, setEmail] = useState(editingTenant?.email ?? "");
  const [permanentAddress, setPermanentAddress] = useState(
    editingTenant?.permanentAddress ?? ""
  );
  const [city, setCity] = useState(editingTenant?.city ?? "");
  const [stateName, setStateName] = useState(editingTenant?.state ?? "");
  const [pinCode, setPinCode] = useState(editingTenant?.pinCode ?? "");

  // 3. Emergency
  const [emergencyName, setEmergencyName] = useState(
    editingTenant?.emergencyContactName ?? ""
  );
  const [emergencyPhone, setEmergencyPhone] = useState(
    editingTenant?.emergencyContactPhone ??
      editingTenant?.emergencyContact ??
      "+91 "
  );
  const [emergencyRelation, setEmergencyRelation] = useState(
    editingTenant?.emergencyContactRelation ?? "Parent"
  );

  // 4. Identity
  const [docType, setDocType] = useState<IdentityDocType>(
    editingTenant?.identityDocumentType ?? "Aadhaar"
  );
  const [docNumber, setDocNumber] = useState(
    editingTenant?.identityDocumentNumber ?? ""
  );

  // 5. Tenancy
  const [bedId, setBedId] = useState(
    editingTenant?.bedId ?? firstVacant?.id ?? ""
  );
  const [checkInDate, setCheckInDate] = useState(
    editingTenant?.checkInDate ??
      editingTenant?.joiningDate ??
      new Date().toISOString().slice(0, 10)
  );
  const [expectedCheckOut, setExpectedCheckOut] = useState(
    editingTenant?.expectedCheckOutDate ?? ""
  );
  const [monthlyRent, setMonthlyRent] = useState(
    editingTenant
      ? String(editingTenant.monthlyRent)
      : firstVacant
      ? String(firstVacant.rent)
      : "9000"
  );
  const [securityDeposit, setSecurityDeposit] = useState(
    editingTenant
      ? String(editingTenant.securityDeposit)
      : firstVacant
      ? String(firstVacant.rent * 2)
      : "18000"
  );
  const [dueDay, setDueDay] = useState(
    editingTenant ? String(editingTenant.dueDay) : "5"
  );
  const [status, setStatus] = useState<Exclude<TenantStatus, "Checked Out">>(
    editingTenant && editingTenant.status !== "Checked Out"
      ? editingTenant.status
      : "Active"
  );
  const [notes, setNotes] = useState(
    editingTenant?.notes ?? prefill?.notes ?? ""
  );

  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const effectiveBedId = vacantBeds.some((b) => b.id === bedId)
    ? bedId
    : firstVacant?.id ?? "";

  const handleBedSelect = (nextBedId: string) => {
    setBedId(nextBedId);
    const bed = scopedBeds.find((b) => b.id === nextBedId);
    if (bed) {
      setMonthlyRent(String(bed.rent));
      setSecurityDeposit(String(bed.rent * 2));
    }
  };

  if (
    editingTenant &&
    staffScope.isStaff &&
    !staffScope.isPropertyAssigned(editingTenant.propertyId)
  ) {
    return (
      <div className="space-y-4 py-2">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          This tenant belongs to an unassigned property and cannot be edited in
          Staff Demo Mode.
        </div>
        <div className="flex justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError("");

    if (!fullName.trim()) {
      setFormError("Full name is required.");
      return;
    }
    if (!tenantCode.trim()) {
      setFormError("Unique tenant code is required.");
      return;
    }
    if (!isValidPhoneIN(phone)) {
      setFormError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (email && !isValidEmail(email)) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (!isValidPhoneIN(emergencyPhone)) {
      setFormError("Please enter a valid emergency contact phone number.");
      return;
    }

    setSubmitting(true);
    let ok = false;

    if (editingTenant) {
      ok = updateTenant(editingTenant.id, {
        tenantCode,
        fullName,
        gender,
        dateOfBirth,
        phone,
        alternatePhone,
        email,
        permanentAddress,
        city,
        state: stateName,
        pinCode,
        emergencyContact: emergencyPhone,
        emergencyContactName: emergencyName,
        emergencyContactPhone: emergencyPhone,
        emergencyContactRelation: emergencyRelation,
        identityDocumentType: docType,
        identityDocumentNumber: docNumber,
        expectedCheckOutDate: expectedCheckOut,
        monthlyRent: Number(monthlyRent),
        securityDeposit: Number(securityDeposit),
        dueDay: Number(dueDay),
        status,
        notes,
      });
    } else {
      const selectedBed = vacantBeds.find((b) => b.id === effectiveBedId);
      if (!selectedBed || !staffScope.isPropertyAssigned(selectedBed.propertyId)) {
        setFormError("Please select a valid vacant bed.");
        setSubmitting(false);
        return;
      }
      ok = addTenant({
        tenantCode,
        fullName,
        gender,
        dateOfBirth,
        phone,
        alternatePhone,
        email,
        permanentAddress,
        city,
        state: stateName,
        pinCode,
        emergencyContact: emergencyPhone,
        emergencyContactName: emergencyName,
        emergencyContactPhone: emergencyPhone,
        emergencyContactRelation: emergencyRelation,
        identityDocumentType: docType,
        identityDocumentNumber: docNumber,
        propertyId: selectedBed.propertyId,
        roomId: selectedBed.roomId,
        bedId: selectedBed.id,
        checkInDate,
        expectedCheckOutDate: expectedCheckOut,
        monthlyRent: Number(monthlyRent),
        securityDeposit: Number(securityDeposit),
        dueDay: Number(dueDay),
        notes,
      });
    }

    setSubmitting(false);
    if (ok) {
      onSuccess?.();
      onClose();
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
        {formError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {formError}
          </div>
        )}

        {/* 1. Personal Information */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] border-b border-slate-100 pb-1">
            1. Personal Information
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Full Name" required>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Vivek Sharma"
                required
              />
            </FormField>
            <FormField label="Tenant Code (Unique)" required>
              <Input
                value={tenantCode}
                onChange={(e) => setTenantCode(e.target.value)}
                placeholder="PG-1035"
                required
              />
            </FormField>
            <FormField label="Gender">
              <Select
                value={gender}
                onChange={(e) => setGender(e.target.value as TenantGender)}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </Select>
            </FormField>
            <FormField label="Date of Birth">
              <Input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
            </FormField>
          </div>
        </section>

        {/* 2. Contact Information */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] border-b border-slate-100 pb-1">
            2. Contact Information
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField label="Mobile Number" required>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                required
              />
            </FormField>
            <FormField label="Alternate Phone">
              <Input
                value={alternatePhone}
                onChange={(e) => setAlternatePhone(e.target.value)}
                placeholder="Optional"
              />
            </FormField>
            <FormField label="Email">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </FormField>
          </div>
          <FormField label="Permanent Address">
            <Input
              value={permanentAddress}
              onChange={(e) => setPermanentAddress(e.target.value)}
              placeholder="House No, Street, Locality"
            />
          </FormField>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="City">
              <Input value={city} onChange={(e) => setCity(e.target.value)} />
            </FormField>
            <FormField label="State">
              <Input
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
              />
            </FormField>
            <FormField label="PIN Code">
              <Input
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
              />
            </FormField>
          </div>
        </section>

        {/* 3. Emergency Contact */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] border-b border-slate-100 pb-1">
            3. Emergency Contact
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField label="Contact Name">
              <Input
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                placeholder="Parent / Guardian"
              />
            </FormField>
            <FormField label="Contact Phone" required>
              <Input
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Relation">
              <Input
                value={emergencyRelation}
                onChange={(e) => setEmergencyRelation(e.target.value)}
                placeholder="Father / Mother / Spouse"
              />
            </FormField>
          </div>
        </section>

        {/* 4. Identity Information */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] border-b border-slate-100 pb-1">
            4. Identity Information
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Document Type">
              <Select
                value={docType}
                onChange={(e) => setDocType(e.target.value as IdentityDocType)}
              >
                <option value="Aadhaar">Aadhaar</option>
                <option value="PAN">PAN</option>
                <option value="Passport">Passport</option>
                <option value="Driving License">Driving License</option>
                <option value="Voter ID">Voter ID</option>
              </Select>
            </FormField>
            <FormField label="Document Number">
              <Input
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                placeholder="e.g. 1234 5678 9012"
              />
            </FormField>
          </div>
        </section>

        {/* 5. Tenancy Information */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] border-b border-slate-100 pb-1">
            5. Tenancy Information
          </h3>
          {!editingTenant && (
            <FormField label="Assign Vacant Bed" required>
              <Select
                value={effectiveBedId}
                onChange={(e) => handleBedSelect(e.target.value)}
              >
                {vacantBeds.length === 0 ? (
                  <option value="">No vacant beds available</option>
                ) : (
                  vacantBeds.map((b) => {
                    const prop = properties.find((p) => p.id === b.propertyId);
                    const room = rooms.find((r) => r.id === b.roomId);
                    return (
                      <option key={b.id} value={b.id}>
                        {prop?.name} — Room {room?.roomNumber} ({b.label}) • ₹
                        {b.rent}/mo
                      </option>
                    );
                  })
                )}
              </Select>
            </FormField>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {!editingTenant && (
              <FormField label="Check-in Date" required>
                <Input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  required
                />
              </FormField>
            )}
            <FormField label="Expected Checkout">
              <Input
                type="date"
                value={expectedCheckOut}
                onChange={(e) => setExpectedCheckOut(e.target.value)}
              />
            </FormField>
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
            <FormField label="Rent Due Day">
              <Input
                type="number"
                min={1}
                max={28}
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
              />
            </FormField>
            {editingTenant && editingTenant.status !== "Checked Out" && (
              <FormField label="Tenant Status">
                <Select
                  value={status}
                  onChange={(e) =>
                    setStatus(
                      e.target.value as Exclude<TenantStatus, "Checked Out">
                    )
                  }
                >
                  <option value="Active">Active</option>
                  <option value="Notice Period">Notice Period</option>
                  <option value="Checkout Pending">Checkout Pending</option>
                  <option value="Upcoming">Upcoming</option>
                </Select>
              </FormField>
            )}
          </div>

          <FormField label="Notes">
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Workplace, food preference, vehicle number..."
            />
          </FormField>
        </section>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={submitting || (!editingTenant && vacantBeds.length === 0)}
          >
            {submitting
              ? "Saving..."
              : editingTenant
              ? "Save Changes"
              : "Save & Check In"}
          </Button>
        </div>
      </form>
  );
}

export function TenantFormModal({
  open,
  onClose,
  editingTenant,
  prefill,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  editingTenant?: Tenant | null;
  prefill?: {
    fullName?: string;
    phone?: string;
    propertyId?: string;
    notes?: string;
  } | null;
  onSuccess?: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        editingTenant
          ? `Edit Tenant — ${editingTenant.fullName}`
          : prefill
          ? "Convert Enquiry to Tenant"
          : "Add New Tenant"
      }
      description="Complete personal, contact, emergency, identity, and tenancy details"
      maxWidth="lg"
    >
      {open && (
        <TenantForm
          key={editingTenant?.id ?? (prefill ? `prefill-${prefill.fullName}` : "new")}
          onClose={onClose}
          editingTenant={editingTenant}
          prefill={prefill}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
}
