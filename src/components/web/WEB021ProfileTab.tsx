"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface AccountProfileValues {
  firstName: string;
  lastName: string;
  email: string;
  contactPhone: string;
  jobTitle: string;
  department: string;
  bio: string;
}

interface WEB021ProfileTabProps {
  initialProfile: AccountProfileValues;
  emailConfirmed: boolean;
  initialPendingEmail: string | null;
  initials: string;
  onProfileSaved: (saved: AccountProfileValues, pendingEmail: string | null) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s()-]{5,20}$/;

function classifyProfileSaveError(rawMessage: string | undefined): string {
  const lower = (rawMessage ?? "").toLowerCase();
  if (lower.includes("rate limit") || lower.includes("too many")) {
    return "Too many update requests were sent recently. Please wait a moment and try again.";
  }
  if (lower.includes("already") && lower.includes("email")) {
    return "That email address cannot be assigned right now. Please try another address.";
  }
  if (lower.includes("failed to fetch") || lower.includes("network")) {
    return "Unable to reach the authentication service. Please check your connection and try again.";
  }
  if (lower.includes("session") || lower.includes("not authenticated")) {
    return "Your session has expired. Please sign in again.";
  }
  return "Unable to update your profile right now. Please try again.";
}

/**
 * Section A: Authenticated Personal Profile editing via Supabase Auth updateUser.
 */
export function WEB021ProfileTab({
  initialProfile,
  emailConfirmed,
  initialPendingEmail,
  initials,
  onProfileSaved,
}: WEB021ProfileTabProps) {
  const [savedProfile, setSavedProfile] =
    useState<AccountProfileValues>(initialProfile);
  const [formValues, setFormValues] =
    useState<AccountProfileValues>(initialProfile);
  const [pendingEmail, setPendingEmail] = useState<string | null>(
    initialPendingEmail
  );
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const updateField = <K extends keyof AccountProfileValues>(
    key: K,
    value: AccountProfileValues[K]
  ) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (errorMessage) setErrorMessage(null);
    if (successMessage) setSuccessMessage(null);
  };

  const handleDiscard = () => {
    setFormValues(savedProfile);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (saving) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    const firstName = formValues.firstName.trim();
    const lastName = formValues.lastName.trim();
    const nextEmail = formValues.email.trim();
    const contactPhone = formValues.contactPhone.trim();
    const jobTitle = formValues.jobTitle.trim();
    const department = formValues.department.trim();
    const bio = formValues.bio.trim();

    if (!firstName) {
      setErrorMessage("Please enter your first name.");
      return;
    }

    if (!nextEmail || !EMAIL_REGEX.test(nextEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (contactPhone && !PHONE_REGEX.test(contactPhone)) {
      setErrorMessage("Please enter a valid contact phone number.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();

      if (userErr || !user) {
        setErrorMessage("Your session has expired. Please sign in again.");
        return;
      }

      const existingMeta =
        user.user_metadata && typeof user.user_metadata === "object"
          ? user.user_metadata
          : {};

      const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
      const updatedMetadata = {
        ...existingMeta,
        first_name: firstName,
        last_name: lastName,
        full_name: fullName || firstName,
        job_title: jobTitle,
        department,
        bio,
        contact_phone: contactPhone,
      };

      const { error: metaError } = await supabase.auth.updateUser({
        data: updatedMetadata,
      });

      if (metaError) {
        setErrorMessage(classifyProfileSaveError(metaError.message));
        return;
      }

      let nextPendingEmail = pendingEmail;
      let emailNotice = "";
      const currentAuthEmail = (user.email ?? savedProfile.email).trim();

      if (nextEmail.toLowerCase() !== currentAuthEmail.toLowerCase()) {
        const { error: emailError } = await supabase.auth.updateUser(
          { email: nextEmail },
          {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          }
        );

        if (emailError) {
          setErrorMessage(
            `Profile details were saved, but email change could not start: ${classifyProfileSaveError(emailError.message)}`
          );
          const committedWithoutEmail: AccountProfileValues = {
            firstName,
            lastName,
            email: currentAuthEmail,
            contactPhone,
            jobTitle,
            department,
            bio,
          };
          setSavedProfile(committedWithoutEmail);
          setFormValues(committedWithoutEmail);
          onProfileSaved(committedWithoutEmail, pendingEmail);
          return;
        }

        nextPendingEmail = nextEmail;
        setPendingEmail(nextEmail);
        emailNotice =
          " Email confirmation has been requested; your existing email stays active until verified.";
      }

      const nextCommitted: AccountProfileValues = {
        firstName,
        lastName,
        email: currentAuthEmail,
        contactPhone,
        jobTitle,
        department,
        bio,
      };

      setSavedProfile(nextCommitted);
      setFormValues(nextCommitted);
      onProfileSaved(nextCommitted, nextPendingEmail);
      setSuccessMessage(`Profile updated successfully.${emailNotice}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : undefined;
      setErrorMessage(classifyProfileSaveError(msg));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="web-021-panel-profile" role="tabpanel" aria-labelledby="tab-profile">
      <div className="web-021-sectionhead">
        <h2>Personal profile</h2>
        <p>Update the details associated with your authenticated user account.</p>
      </div>

      <div className="web-021-profiletop">
        <div className="web-021-bigavatar" aria-hidden="true">
          {initials}
        </div>
        <div>
          <b>Profile photo</b>
          <span>
            Profile photo upload is unavailable until secure storage is
            configured.
          </span>
          <button type="button" className="web-021-smallbtn" disabled>
            Photo upload unavailable
          </button>
        </div>
      </div>

      <form id="web-021-profile-form" onSubmit={handleSubmit} noValidate>
        <div className="web-021-formgrid">
          <div className="web-021-field">
            <label htmlFor="web-021-first">First name *</label>
            <input
              id="web-021-first"
              name="firstName"
              type="text"
              maxLength={60}
              required
              value={formValues.firstName}
              onChange={(e) => updateField("firstName", e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="web-021-field">
            <label htmlFor="web-021-last">Last name</label>
            <input
              id="web-021-last"
              name="lastName"
              type="text"
              maxLength={60}
              value={formValues.lastName}
              onChange={(e) => updateField("lastName", e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="web-021-field">
            <label htmlFor="web-021-email">Email address *</label>
            <input
              id="web-021-email"
              name="email"
              type="email"
              maxLength={120}
              required
              value={formValues.email}
              onChange={(e) => updateField("email", e.target.value)}
              disabled={saving}
            />
            <span className="web-021-hint">
              Status: {emailConfirmed ? "Verified" : "Verification pending"} ·
              Changing your email requires verification.
              {pendingEmail ? ` Pending confirmation: ${pendingEmail}.` : ""}
            </span>
          </div>

          <div className="web-021-field">
            <label htmlFor="web-021-phone">Contact phone number</label>
            <input
              id="web-021-phone"
              name="contactPhone"
              type="tel"
              maxLength={24}
              placeholder="Add unverified contact number"
              value={formValues.contactPhone}
              onChange={(e) => updateField("contactPhone", e.target.value)}
              disabled={saving}
            />
            <span className="web-021-hint">
              Saved as an unverified contact number in profile metadata only.
            </span>
          </div>

          <div className="web-021-field">
            <label htmlFor="web-021-job">Job title</label>
            <input
              id="web-021-job"
              name="jobTitle"
              type="text"
              maxLength={80}
              placeholder="e.g. Property Manager"
              value={formValues.jobTitle}
              onChange={(e) => updateField("jobTitle", e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="web-021-field">
            <label htmlFor="web-021-department">Department</label>
            <input
              id="web-021-department"
              name="department"
              type="text"
              maxLength={80}
              placeholder="e.g. Operations"
              value={formValues.department}
              onChange={(e) => updateField("department", e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="web-021-field web-021-field-full">
            <label htmlFor="web-021-bio">About</label>
            <input
              id="web-021-bio"
              name="bio"
              type="text"
              maxLength={240}
              placeholder="A short description (optional)"
              value={formValues.bio}
              onChange={(e) => updateField("bio", e.target.value)}
              disabled={saving}
            />
          </div>
        </div>

        {successMessage ? (
          <div
            className="web-021-notice web-021-notice-success"
            id="web-021-profile-success"
            role="status"
            aria-live="polite"
          >
            {successMessage}
          </div>
        ) : null}

        {errorMessage ? (
          <div
            className="web-021-notice web-021-notice-error"
            id="web-021-profile-error"
            role="alert"
          >
            {errorMessage}
          </div>
        ) : null}

        <div className="web-021-actions">
          <button
            type="button"
            className="web-021-btn"
            id="web-021-discard-btn"
            onClick={handleDiscard}
            disabled={saving}
          >
            Discard changes
          </button>
          <button
            type="submit"
            className="web-021-btn web-021-btn-primary"
            id="web-021-save-profile-btn"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
