import React from "react";
import "./web-009.css";
import { WEB009Navbar } from "./WEB009Navbar";
import { WEB009Hero } from "./WEB009Hero";
import { WEB009PropertyOps } from "./WEB009PropertyOps";
import { WEB009FinancialWorkflows } from "./WEB009FinancialWorkflows";
import { WEB009TeamCoordination } from "./WEB009TeamCoordination";
import { WEB009ReportsSnapshot } from "./WEB009ReportsSnapshot";
import { WEB009PropertyTypes } from "./WEB009PropertyTypes";
import { WEB009Workflow } from "./WEB009Workflow";
import { WEB009ContactCTA } from "./WEB009ContactCTA";
import { WEB009Footer } from "./WEB009Footer";

/**
 * Isolated Features Overview page container for WEB-009 (/features).
 */
export function WEB009FeaturesPage() {
  return (
    <div className="web-009-root">
      <WEB009Navbar />
      <main>
        <WEB009Hero />
        <WEB009PropertyOps />
        <WEB009FinancialWorkflows />
        <WEB009TeamCoordination />
        <WEB009ReportsSnapshot />
        <WEB009PropertyTypes />
        <WEB009Workflow />
        <WEB009ContactCTA />
      </main>
      <WEB009Footer />
    </div>
  );
}
