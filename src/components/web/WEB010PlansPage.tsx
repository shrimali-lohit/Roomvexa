import React from "react";
import "./web-010.css";
import { WEB010Navbar } from "./WEB010Navbar";
import { WEB010Hero } from "./WEB010Hero";
import { WEB010PlansGrid } from "./WEB010PlansGrid";
import { WEB010Addons } from "./WEB010Addons";
import { WEB010Compare } from "./WEB010Compare";
import { WEB010ContactCTA } from "./WEB010ContactCTA";
import { WEB010FAQ } from "./WEB010FAQ";
import { WEB010Footer } from "./WEB010Footer";

/**
 * Isolated root page composition for WEB-010 Pricing & Plans (/plans).
 */
export function WEB010PlansPage() {
  return (
    <div className="web-010-root">
      <WEB010Navbar />
      <main>
        <WEB010Hero />
        <WEB010PlansGrid />
        <WEB010Addons />
        <WEB010Compare />
        <WEB010ContactCTA />
        <WEB010FAQ />
      </main>
      <WEB010Footer />
    </div>
  );
}
