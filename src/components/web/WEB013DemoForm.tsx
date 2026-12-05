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

const PORTFOLIO_SIZES = [
  "1 property",
  "2–5 properties",
  "6–10 properties",
  "11–25 properties",
  "26+ properties",
  "Not sure yet",
];

const EXPLORATION_AREAS = [
  "Property and unit management",
  "Tenant / resident management",
  "Leases and bookings",
  "Payments and collections",
  "Maintenance and work orders",
  "Reports and analytics",
  "Complete platform walkthrough",
];

const CONTACT_TIMES = ["Morning", "Afternoon", "Evening"];

/**
 * Front-end only enquiry and demo validation form for WEB-013 (/contact#demo-form).
 * Performs native HTML5 constraint validation without transmitting, storing, or persisting data.
 */
export function WEB013DemoForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted && successRef.current) {
      successRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [submitted]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;
    if (!form.reportValidity()) {
      setSubmitted(false);
      return;
    }
    setSubmitted(true);
  };

  return (
    <section className="web-013-formcard" id="demo-form">
      <div className="web-013-formhead">
        <div className="web-013-eyebrow">Book a demo / enquiry</div>
        <h2>Tell us what you need</h2>
        <p>
          Fields marked with * are required. This is a front-end form
          prototype.
        </p>
      </div>

      <form
        ref={formRef}
        id="web-013-contact-form"
        className="web-013-formgrid"
        onSubmit={handleSubmit}
      >
        <div className="web-013-field">
          <label htmlFor="web-013-name">Full name *</label>
          <input
            id="web-013-name"
            name="name"
            required
            placeholder="Your full name"
          />
        </div>

        <div className="web-013-field">
          <label htmlFor="web-013-email">Work email *</label>
          <input
            id="web-013-email"
            name="email"
            type="email"
            required
            placeholder="you@company.com"
          />
        </div>

        <div className="web-013-field">
          <label htmlFor="web-013-phone">Phone number</label>
          <input
            id="web-013-phone"
            name="phone"
            type="tel"
            placeholder="+91 00000 00000"
          />
        </div>

        <div className="web-013-field">
          <label htmlFor="web-013-company">Company / organisation</label>
          <input
            id="web-013-company"
            name="company"
            placeholder="Your organisation"
          />
        </div>

        <div className="web-013-field">
          <label htmlFor="web-013-property">Property type *</label>
          <select id="web-013-property" name="property" required defaultValue="">
            <option value="">Select property type</option>
            {PROPERTY_TYPES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="web-013-field">
          <label htmlFor="web-013-portfolio">Portfolio size</label>
          <select id="web-013-portfolio" name="portfolio" defaultValue="">
            <option value="">Select portfolio size</option>
            {PORTFOLIO_SIZES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="web-013-field">
          <label htmlFor="web-013-interest">
            What would you like to explore?
          </label>
          <select id="web-013-interest" name="interest" defaultValue="">
            <option value="">Choose an area</option>
            {EXPLORATION_AREAS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="web-013-field">
          <label htmlFor="web-013-time">Preferred contact time</label>
          <select id="web-013-time" name="time" defaultValue="">
            <option value="">No preference</option>
            {CONTACT_TIMES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="web-013-field web-013-field-full">
          <label htmlFor="web-013-message">
            Tell us about your requirements
          </label>
          <textarea
            id="web-013-message"
            name="message"
            placeholder="What are you managing today, and what would you like to improve?"
          />
          <span className="web-013-hint">
            Please do not include passwords, payment details or other sensitive
            information.
          </span>
        </div>

        <label className="web-013-consent" htmlFor="web-013-consent">
          <input id="web-013-consent" name="consent" type="checkbox" required />
          <span>
            I agree to be contacted about this enquiry. Review our{" "}
            <Link
              className="web-013-consent-link"
              href="/legal/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </Link>{" "}
            (demo validation only; no consent or enquiry is submitted to a
            backend).
          </span>
        </label>

        {submitted ? (
          <div
            ref={successRef}
            className="web-013-success"
            id="web-013-success"
            role="status"
            aria-live="polite"
          >
            Thank you. Your form has been validated in this demo. No enquiry has
            been sent to Roomvexa.
          </div>
        ) : null}

        <div className="web-013-submitrow">
          <button className="web-013-btn web-013-btn-primary" type="submit">
            Request a conversation ↗
          </button>
          <span className="web-013-formnote">
            Prototype only · No backend submission
          </span>
        </div>
      </form>
    </section>
  );
}
