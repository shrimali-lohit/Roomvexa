import React from "react";
import "./web-006.css";
import { WEB006Navbar } from "./WEB006Navbar";
import { WEB006Hero } from "./WEB006Hero";
import { WEB006JourneyCapabilities } from "./WEB006JourneyCapabilities";
import { WEB006RoomAllocation } from "./WEB006RoomAllocation";
import { WEB006Workflow } from "./WEB006Workflow";
import { WEB006PortfolioBenefits } from "./WEB006PortfolioBenefits";
import { WEB006ContactCTA } from "./WEB006ContactCTA";
import { WEB006FAQ } from "./WEB006FAQ";
import { WEB006Footer } from "./WEB006Footer";

/**
 * Isolated Student Accommodation page container for WEB-006 (/student-accommodation).
 */
export function WEB006StudentAccommodationPage() {
  return (
    <div className="web-006-root">
      <WEB006Navbar />
      <main>
        <WEB006Hero />
        <WEB006JourneyCapabilities />
        <WEB006RoomAllocation />
        <WEB006Workflow />
        <WEB006PortfolioBenefits />
        <WEB006ContactCTA />
        <WEB006FAQ />
      </main>
      <WEB006Footer />
    </div>
  );
}
