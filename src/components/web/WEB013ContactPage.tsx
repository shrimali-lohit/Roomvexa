import React from "react";
import "./web-013.css";
import { WEB013Navbar } from "./WEB013Navbar";
import { WEB013Hero } from "./WEB013Hero";
import { WEB013InfoPanel } from "./WEB013InfoPanel";
import { WEB013DemoForm } from "./WEB013DemoForm";
import { WEB013Workflow } from "./WEB013Workflow";
import { WEB013FAQ } from "./WEB013FAQ";
import { WEB013Footer } from "./WEB013Footer";

/**
 * Isolated root page composition for WEB-013 Contact & Book a Demo (/contact).
 */
export function WEB013ContactPage() {
  return (
    <div className="web-013-root">
      <WEB013Navbar />
      <WEB013Hero />
      <main>
        <div className="web-013-wrap web-013-layout">
          <WEB013InfoPanel />
          <WEB013DemoForm />
        </div>
        <WEB013Workflow />
        <WEB013FAQ />
      </main>
      <WEB013Footer />
    </div>
  );
}
