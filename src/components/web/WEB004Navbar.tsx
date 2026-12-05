"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip and responsive navigation header for WEB-004 (/residential).
 */
export function WEB004Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);

  return (
    <>
      <div className="web-004-announce">
        A connected way to manage your residential portfolio.
      </div>
      <div className="web-004-nav-header">
        <div className="web-004-wrap">
          <header className="web-004-nav">
            <Link className="web-004-brand" href="/website">
              <span className="web-004-mark" aria-hidden="true">
                R
              </span>
              Roomvexa
            </Link>

            <nav
              className="web-004-links"
              aria-label="Residential page navigation"
            >
              <Link href="/solutions">All Solutions</Link>
              <Link href="/residential#features">Features</Link>
              <Link href="/residential#workflow">How It Works</Link>
              <Link href="/residential#contact">Contact</Link>
            </nav>

            <Link
              className="web-004-btn web-004-primary web-004-nav-cta"
              href="/residential#contact"
            >
              Book a Demo →
            </Link>

            <button
              type="button"
              className="web-004-menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              ☰
            </button>
          </header>

          <nav
            className={`web-004-mobile-nav ${
              mobileOpen ? "web-004-mobile-nav-open" : ""
            }`}
            aria-label="Mobile navigation"
          >
            <Link href="/solutions" onClick={closeMenu}>
              All Solutions
            </Link>
            <Link href="/residential#features" onClick={closeMenu}>
              Features
            </Link>
            <Link href="/residential#workflow" onClick={closeMenu}>
              How It Works
            </Link>
            <Link href="/residential#contact" onClick={closeMenu}>
              Contact
            </Link>
            <Link href="/residential#contact" onClick={closeMenu}>
              Book a Demo →
            </Link>
          </nav>
        </div>
      </div>
    </>
  );
}
