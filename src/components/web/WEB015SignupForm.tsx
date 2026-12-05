"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

const PROPERTY_TYPES = [
  "Residential",
  "PG / Hostel",
  "Student accommodation",
  "Vacation rental",
  "Commercial",
  "Mixed portfolio",
  "Other",
];

/**
 * Frontend-only account creation prototype form for WEB-015 (/create-account).
 * Validates inputs in the browser without creating accounts, calling APIs, or storing data.
 */
export function WEB015SignupForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeVisible, setNoticeVisible] = useState(false);

  useEffect(() => {
    if (noticeVisible && noticeRef.current) {
      noticeRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [noticeVisible]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setNoticeVisible(false);

    const form = formRef.current;
    if (!form) return;
    if (!form.reportValidity()) {
      return;
    }

    const passwordVal = passwordRef.current?.value ?? "";
    const confirmVal = confirmRef.current?.value ?? "";
    if (passwordVal !== confirmVal) {
      setErrorMessage(
        "Your passwords do not match. Please check and try again."
      );
      return;
    }

    setNoticeVisible(true);
  };

  return (
    <>
      <form
        ref={formRef}
        id="web-015-signup-form"
        className="web-015-formgrid"
        onSubmit={handleSubmit}
      >
        {errorMessage ? (
          <div className="web-015-error" id="web-015-error" role="alert">
            {errorMessage}
          </div>
        ) : null}

        <div className="web-015-field">
          <label htmlFor="web-015-first">First name *</label>
          <input
            id="web-015-first"
            name="first"
            required
            autoComplete="given-name"
            placeholder="First name"
          />
        </div>

        <div className="web-015-field">
          <label htmlFor="web-015-last">Last name *</label>
          <input
            id="web-015-last"
            name="last"
            required
            autoComplete="family-name"
            placeholder="Last name"
          />
        </div>

        <div className="web-015-field web-015-field-full">
          <label htmlFor="web-015-email">Work email *</label>
          <input
            id="web-015-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
          />
        </div>

        <div className="web-015-field web-015-field-full">
          <label htmlFor="web-015-company">Business / organisation name *</label>
          <input
            id="web-015-company"
            name="company"
            required
            autoComplete="organization"
            placeholder="Your business name"
          />
        </div>

        <div className="web-015-field">
          <label htmlFor="web-015-phone">Phone number</label>
          <input
            id="web-015-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 00000 00000"
          />
        </div>

        <div className="web-015-field">
          <label htmlFor="web-015-type">Primary property type *</label>
          <select id="web-015-type" name="type" required defaultValue="">
            <option value="">Select type</option>
            {PROPERTY_TYPES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="web-015-field web-015-field-full">
          <label htmlFor="web-015-password">Create password *</label>
          <div className="web-015-password">
            <input
              ref={passwordRef}
              id="web-015-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="At least 8 characters"
            />
            <button
              className="web-015-toggle"
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <span className="web-015-hint">
            Use at least 8 characters. Choose a password you do not use
            elsewhere.
          </span>
        </div>

        <div className="web-015-field web-015-field-full">
          <label htmlFor="web-015-confirm">Confirm password *</label>
          <div className="web-015-password">
            <input
              ref={confirmRef}
              id="web-015-confirm"
              name="confirm"
              type={showConfirm ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Re-enter your password"
            />
            <button
              className="web-015-toggle"
              type="button"
              aria-label={
                showConfirm ? "Hide confirm password" : "Show confirm password"
              }
              aria-pressed={showConfirm}
              onClick={() => setShowConfirm((prev) => !prev)}
            >
              {showConfirm ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="web-015-checks">
          <input id="web-015-terms" name="terms" type="checkbox" required />
          <label htmlFor="web-015-terms">
            I agree to the{" "}
            <Link href="/legal/terms" target="_blank" rel="noopener noreferrer">
              Terms of Service
            </Link>{" "}
            and acknowledge the{" "}
            <Link
              href="/legal/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </Link>
            .
          </label>
        </div>

        <div className="web-015-checks">
          <input id="web-015-updates" name="updates" type="checkbox" />
          <label htmlFor="web-015-updates">
            Send me occasional product updates and practical property management
            insights (optional).
          </label>
        </div>

        <button className="web-015-submit" type="submit">
          Create account →
        </button>
      </form>

      {noticeVisible ? (
        <div
          ref={noticeRef}
          className="web-015-notice"
          id="web-015-notice"
          role="status"
          aria-live="polite"
        >
          Your details passed the front-end demo validation. No account has been
          created and no information has been sent to a server.
        </div>
      ) : null}
    </>
  );
}
