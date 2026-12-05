import React from "react";
import "./web-005.css";
import { WEB005Navbar } from "./WEB005Navbar";
import { WEB005Hero } from "./WEB005Hero";
import { WEB005Features } from "./WEB005Features";
import { WEB005RoomBedVisibility } from "./WEB005RoomBedVisibility";
import { WEB005ResidentPayments } from "./WEB005ResidentPayments";
import { WEB005Workflow } from "./WEB005Workflow";
import { WEB005OperatingModels } from "./WEB005OperatingModels";
import { WEB005ContactCTA } from "./WEB005ContactCTA";
import { WEB005Footer } from "./WEB005Footer";

/**
 * Isolated PG & Hostel Management page container for WEB-005 (/pg-hostel).
 */
export function WEB005PGHostelPage() {
  return (
    <div className="web-005-root">
      <WEB005Navbar />
      <main>
        <WEB005Hero />
        <WEB005Features />
        <WEB005RoomBedVisibility />
        <WEB005ResidentPayments />
        <WEB005Workflow />
        <WEB005OperatingModels />
        <WEB005ContactCTA />
      </main>
      <WEB005Footer />
    </div>
  );
}
