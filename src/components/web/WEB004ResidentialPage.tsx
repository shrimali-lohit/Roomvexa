import React from "react";
import "./web-004.css";
import { WEB004Navbar } from "./WEB004Navbar";
import { WEB004Hero } from "./WEB004Hero";
import { WEB004Features } from "./WEB004Features";
import { WEB004PortfolioVisibility } from "./WEB004PortfolioVisibility";
import { WEB004Workflow } from "./WEB004Workflow";
import { WEB004TeamCollaboration } from "./WEB004TeamCollaboration";
import { WEB004ContactCTA } from "./WEB004ContactCTA";
import { WEB004Footer } from "./WEB004Footer";

/**
 * Isolated Residential Property Management page container for WEB-004 (/residential).
 */
export function WEB004ResidentialPage() {
  return (
    <div className="web-004-root">
      <WEB004Navbar />
      <main>
        <WEB004Hero />
        <WEB004Features />
        <WEB004PortfolioVisibility />
        <WEB004Workflow />
        <WEB004TeamCollaboration />
        <WEB004ContactCTA />
      </main>
      <WEB004Footer />
    </div>
  );
}
