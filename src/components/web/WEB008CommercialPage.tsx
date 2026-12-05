import React from "react";
import "./web-008.css";
import { WEB008Navbar } from "./WEB008Navbar";
import { WEB008Hero } from "./WEB008Hero";
import { WEB008Capabilities } from "./WEB008Capabilities";
import { WEB008LeaseRegister } from "./WEB008LeaseRegister";
import { WEB008RentCollection } from "./WEB008RentCollection";
import { WEB008Workflow } from "./WEB008Workflow";
import { WEB008PortfolioSnapshot } from "./WEB008PortfolioSnapshot";
import { WEB008ContactCTA } from "./WEB008ContactCTA";
import { WEB008FAQ } from "./WEB008FAQ";
import { WEB008Footer } from "./WEB008Footer";

/**
 * Isolated Commercial Property Management page container for WEB-008 (/commercial).
 */
export function WEB008CommercialPage() {
  return (
    <div className="web-008-root">
      <WEB008Navbar />
      <main>
        <WEB008Hero />
        <WEB008Capabilities />
        <WEB008LeaseRegister />
        <WEB008RentCollection />
        <WEB008Workflow />
        <WEB008PortfolioSnapshot />
        <WEB008ContactCTA />
        <WEB008FAQ />
      </main>
      <WEB008Footer />
    </div>
  );
}
