import React from "react";
import "./web-001.css";
import { WEB001Navbar } from "./WEB001Navbar";
import { WEB001Hero } from "./WEB001Hero";
import { WEB001Solutions } from "./WEB001Solutions";
import { WEB001Features } from "./WEB001Features";
import { WEB001CTA } from "./WEB001CTA";
import { WEB001FAQ } from "./WEB001FAQ";
import { WEB001Footer } from "./WEB001Footer";

/**
 * Isolated Roomvexa WEB-001 Public Marketing Landing Page.
 */
export function WEB001LandingPage() {
  return (
    <div className="web-root">
      <WEB001Navbar />
      <main>
        <WEB001Hero />
        <WEB001Solutions />
        <WEB001Features />
        <WEB001CTA />
        <WEB001FAQ />
      </main>
      <WEB001Footer />
    </div>
  );
}
