"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip and responsive navigation header for WEB-005 (/pg-hostel).
 */
export function WEB005Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);

  return (
    <>
      <div className="web-005-announce">
        Simplify room, bed and resident management with Roomvexa.
      </div>
      <div className="web-005-nav-header">
        <div className="web-005-wrap">
          <header className="web-005-nav">
            <Link className="web-005-brand" href="/website">
              <span className="web-005-mark" aria-hidden="true">
                R
              </span>
              Roomvexa
            </Link>

            <nav
              className="web-005-links"
              aria-label="PG & Hostel page navigation"
            >
              <Link href="/solutions">All Solutions</Link>
              <Link href="/pg-hostel#features">Features</Link>
              <Link href="/pg-hostel#workflow">How It Works</Link>
              <Link href="/pg-hostel#contact">Contact</Link>
            </nav>

            <Link
              className="web-005-btn web-005-primary web-005-nav-cta"
              href="/pg-hostel#contact"
            >
              Book a Demo →
            </Link>

            <button
              type="button"
              className="web-005-menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              ☰
            </button>
          </header>

          <nav
            className={`web-005-mobile-nav ${
              mobileOpen ? "web-005-mobile-nav-open" : ""
            }`}
            aria-label="Mobile navigation"
          >
            <Link href="/solutions" onClick={closeMenu}>
              All Solutions
            </Link>
            <Link href="/pg-hostel#features" onClick={closeMenu}>
              Features
            </Link>
            <Link href="/pg-hostel#workflow" onClick={closeMenu}>
              How It Works
            </Link>
            <Link href="/pg-hostel#contact" onClick={closeMenu}>
              Contact
            </Link>
            <Link href="/pg-hostel#contact" onClick={closeMenu}>
              Book a Demo →
            </Link>
          </nav>
        </div>
      </div>
    </>
  );
}
