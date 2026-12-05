import React from "react";
import Link from "next/link";

const SIDEBAR_ITEMS = [
  { label: "▦ Overview", active: true },
  { label: "⌂ Properties", active: false },
  { label: "▦ Rooms & Beds", active: false },
  { label: "♙ Residents", active: false },
  { label: "₹ Payments", active: false },
  { label: "🍽 Mess", active: false },
  { label: "⚙ Maintenance", active: false },
];

const BED_KPIS = [
  { label: "Total beds", value: "240" },
  { label: "Occupied", value: "198" },
  { label: "Available", value: "42" },
];

const BED_PREVIEW = [
  { room: "A-101", bed: "Bed 1", vacant: false },
  { room: "A-101", bed: "Bed 2", vacant: false },
  { room: "A-101", bed: "Bed 3", vacant: true },
  { room: "A-102", bed: "Bed 1", vacant: false },
  { room: "A-102", bed: "Bed 2", vacant: true },
  { room: "A-102", bed: "Bed 3", vacant: false },
  { room: "A-103", bed: "Bed 1", vacant: false },
  { room: "A-103", bed: "Bed 2", vacant: false },
];

/**
 * Hero section with warm orange-tinted dashboard & bed preview for WEB-005 (/pg-hostel).
 */
export function WEB005Hero() {
  return (
    <section className="web-005-hero">
      <div className="web-005-wrap web-005-hero-grid">
        <div>
          <span className="web-005-tag">PG &amp; HOSTEL MANAGEMENT</span>
          <h1>
            Run Your PG or Hostel With{" "}
            <span className="web-005-grad">More Control.</span>
          </h1>
          <p>
            Manage rooms, beds, resident onboarding, occupancy, rent collection
            and everyday hostel operations through one connected workspace.
          </p>
          <div className="web-005-actions">
            <Link
              className="web-005-btn web-005-primary"
              href="/pg-hostel#contact"
            >
              Book a Demo →
            </Link>
            <Link
              className="web-005-btn web-005-secondary"
              href="/pg-hostel#features"
            >
              Explore Features
            </Link>
          </div>
          <div className="web-005-checks">
            <span>
              <b>✓</b> Room &amp; bed visibility
            </span>
            <span>
              <b>✓</b> Resident workflows
            </span>
            <span>
              <b>✓</b> Payment tracking
            </span>
          </div>
        </div>

        <div
          className="web-005-mock"
          aria-label="Illustrative hostel room and bed dashboard preview"
        >
          <div className="web-005-app">
            <aside className="web-005-side" aria-hidden="true">
              <b>◈ Roomvexa</b>
              {SIDEBAR_ITEMS.map((item) => (
                <span
                  key={item.label}
                  className={item.active ? "web-005-sel" : undefined}
                >
                  {item.label}
                </span>
              ))}
            </aside>

            <div className="web-005-main">
              <div className="web-005-top">
                <span>Hostel occupancy</span>
                <span>Building A⌄</span>
              </div>
              <div className="web-005-overview-title">
                Room &amp; Bed Overview
              </div>

              <div className="web-005-kpis">
                {BED_KPIS.map((kpi) => (
                  <div key={kpi.label} className="web-005-kpi">
                    <small>{kpi.label}</small>
                    <b>{kpi.value}</b>
                  </div>
                ))}
              </div>

              <div className="web-005-bed-box">
                <b>Bed availability preview</b>
                <div className="web-005-beds">
                  {BED_PREVIEW.map((item) => (
                    <div
                      key={`${item.room}-${item.bed}`}
                      className={`web-005-bed ${
                        item.vacant ? "web-005-bed-vacant" : ""
                      }`}
                    >
                      {item.room}
                      <br />
                      {item.bed}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
