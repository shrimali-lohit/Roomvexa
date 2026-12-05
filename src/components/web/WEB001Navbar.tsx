"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Top announcement banner + sticky responsive navigation bar for WEB-001.
 */
export function WEB001Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);

  return (
    <>
      <div className="web-announcement">
        ✨ New: Smarter property operations with automation and unified
        management.{" "}
        <a href="#features">Explore what&apos;s new →</a>
      </div>
      <header className="web-nav-wrap">
        <div className="web-container">
          <nav className="web-nav" aria-label="Primary website navigation">
            <Link className="web-brand" href="/website">
              <span className="web-brand-mark">R</span>
              Roomvexa
            </Link>

            <div className="web-nav-links">
              <a href="#solutions">Solutions⌄</a>
              <a href="#features">Features</a>
              <Link href="/roomvexa/pricing">Pricing</Link>
              <a href="#integrations">Integrations</a>
              <a href="#resources">Resources⌄</a>
              <a href="#about">About</a>
            </div>

            <div className="web-nav-actions">
              <Link className="web-btn web-btn-secondary" href="/login">
                Log in
              </Link>
              <Link className="web-btn web-btn-primary" href="/signup">
                Get Started Free →
              </Link>
            </div>

            <button
              type="button"
              className="web-menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              ☰
            </button>
          </nav>

          <div
            className={`web-mobile-nav ${
              mobileOpen ? "web-mobile-nav-open" : ""
            }`}
          >
            <a href="#solutions" onClick={closeMenu}>
              Solutions
            </a>
            <a href="#features" onClick={closeMenu}>
              Features
            </a>
            <Link href="/roomvexa/pricing" onClick={closeMenu}>
              Pricing
            </Link>
            <a href="#integrations" onClick={closeMenu}>
              Integrations
            </a>
            <a href="#resources" onClick={closeMenu}>
              Resources
            </a>
            <a href="#about" onClick={closeMenu}>
              About
            </a>
            <Link href="/login" onClick={closeMenu}>
              Log in
            </Link>
            <Link href="/signup" onClick={closeMenu}>
              Get Started Free →
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
