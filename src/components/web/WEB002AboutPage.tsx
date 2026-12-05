import React from "react";
import "./web-002.css";
import { WEB002Navbar } from "./WEB002Navbar";
import { WEB002Hero } from "./WEB002Hero";
import { WEB002Story } from "./WEB002Story";
import { WEB002Values } from "./WEB002Values";
import { WEB002Journey } from "./WEB002Journey";
import { WEB002PropertyTypes } from "./WEB002PropertyTypes";
import { WEB002ContactCTA } from "./WEB002ContactCTA";
import { WEB002Footer } from "./WEB002Footer";

/**
 * Isolated About Roomvexa page container for WEB-002 (/about).
 */
export function WEB002AboutPage() {
  return (
    <div className="web-002-root">
      <WEB002Navbar />
      <main>
        <WEB002Hero />
        <WEB002Story />
        <WEB002Values />
        <WEB002Journey />
        <WEB002PropertyTypes />
        <WEB002ContactCTA />
      </main>
      <WEB002Footer />
    </div>
  );
}
