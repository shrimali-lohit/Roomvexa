import React from "react";
import "./web-011.css";
import { WEB011Navbar } from "./WEB011Navbar";
import { WEB011Hero } from "./WEB011Hero";
import { WEB011AddonsGrid } from "./WEB011AddonsGrid";
import { WEB011IntegrationCategories } from "./WEB011IntegrationCategories";
import { WEB011StackChecklist } from "./WEB011StackChecklist";
import { WEB011Workflow } from "./WEB011Workflow";
import { WEB011ContactCTA } from "./WEB011ContactCTA";
import { WEB011FAQ } from "./WEB011FAQ";
import { WEB011Footer } from "./WEB011Footer";

/**
 * Isolated root page composition for WEB-011 Add-ons & Integrations (/integrations).
 */
export function WEB011IntegrationsPage() {
  return (
    <div className="web-011-root">
      <WEB011Navbar />
      <main>
        <WEB011Hero />
        <WEB011AddonsGrid />
        <WEB011IntegrationCategories />
        <WEB011StackChecklist />
        <WEB011Workflow />
        <WEB011ContactCTA />
        <WEB011FAQ />
      </main>
      <WEB011Footer />
    </div>
  );
}
