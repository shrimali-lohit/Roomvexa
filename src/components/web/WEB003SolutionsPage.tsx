import React from "react";
import "./web-003.css";
import { WEB003Navbar } from "./WEB003Navbar";
import { WEB003Hero } from "./WEB003Hero";
import { WEB003SolutionCards } from "./WEB003SolutionCards";
import { WEB003Platform } from "./WEB003Platform";
import { WEB003Steps } from "./WEB003Steps";
import { WEB003ContactCTA } from "./WEB003ContactCTA";
import { WEB003Footer } from "./WEB003Footer";

/**
 * Isolated Solutions Overview page container for WEB-003 (/solutions).
 */
export function WEB003SolutionsPage() {
  return (
    <div className="web-003-root">
      <WEB003Navbar />
      <main>
        <WEB003Hero />
        <WEB003SolutionCards />
        <WEB003Platform />
        <WEB003Steps />
        <WEB003ContactCTA />
      </main>
      <WEB003Footer />
    </div>
  );
}
