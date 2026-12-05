"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip + responsive navigation header for WEB-003 (/solutions).
 */
export function WEB003Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);

  return (
    <>
      <div className="web-003-announce">
        One connected platform for every property journey.
      </div>
      <div className="web-003-nav-header">
        <div className="web-003-wrap">
          <header className="web-003-nav">
            <Link className="web-003-brand" href="/website">
              <span className="web-003-mark" aria-hidden="true">
                R
              </span>
              Roomvexa
            </Link>

            <nav
              className="web-003-links"
              aria-label="Solutions page navigation"
            >
              <Link href="/website">Home</Link>
              <Link href="/about">About</Link>
              <Link href="/solutions#solutions" aria-current="page">
                Solutions
              </Link>
              <Link href="/solutions#approach">How It Works</Link>
              <Link href="/solutions#contact">Contact</Link>
            </nav>

            <Link
              className="web-003-btn web-003-primary web-003-nav-cta"
              href="/signup"
            >
              Get Started →
            </Link>

            <button
              type="button"
              className="web-003-menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              ☰
            </button>
          </header>

          <nav
            className={`web-003-mobile-nav ${
              mobileOpen ? "web-003-mobile-nav-open" : ""
            }`}
            aria-label="Mobile navigation"
          >
            <Link href="/website" onClick={closeMenu}>
              Home
            </Link>
            <Link href="/about" onClick={closeMenu}>
              About
            </Link>
            <Link
              href="/solutions#solutions"
              aria-current="page"
              onClick={closeMenu}
            >
              Solutions
            </Link>
            <Link href="/solutions#approach" onClick={closeMenu}>
              How It Works
            </Link>
            <Link href="/solutions#contact" onClick={closeMenu}>
              Contact
            </Link>
            <Link href="/signup" onClick={closeMenu}>
              Get Started →
            </Link>
          </nav>
        </div>
      </div>
    </>
  );
}
