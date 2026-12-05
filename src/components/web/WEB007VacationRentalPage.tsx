import React from "react";
import "./web-007.css";
import { WEB007Navbar } from "./WEB007Navbar";
import { WEB007Hero } from "./WEB007Hero";
import { WEB007CapabilitiesGrid } from "./WEB007CapabilitiesGrid";
import { WEB007AvailabilityCalendar } from "./WEB007AvailabilityCalendar";
import { WEB007TurnoverBoard } from "./WEB007TurnoverBoard";
import { WEB007Workflow } from "./WEB007Workflow";
import { WEB007PortfolioSnapshot } from "./WEB007PortfolioSnapshot";
import { WEB007ContactCTA } from "./WEB007ContactCTA";
import { WEB007FAQ } from "./WEB007FAQ";
import { WEB007Footer } from "./WEB007Footer";

/**
 * Isolated Vacation Rental Management page container for WEB-007 (/vacation-rental).
 */
export function WEB007VacationRentalPage() {
  return (
    <div className="web-007-root">
      <WEB007Navbar />
      <main>
        <WEB007Hero />
        <WEB007CapabilitiesGrid />
        <WEB007AvailabilityCalendar />
        <WEB007TurnoverBoard />
        <WEB007Workflow />
        <WEB007PortfolioSnapshot />
        <WEB007ContactCTA />
        <WEB007FAQ />
      </main>
      <WEB007Footer />
    </div>
  );
}
