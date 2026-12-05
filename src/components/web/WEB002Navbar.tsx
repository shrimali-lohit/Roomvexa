"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip + responsive navigation header for WEB-002 (/about).
 */
export function WEB002Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);

  return (
    <>
      <div className="web-002-announce">
        A clearer way to manage property operations — meet Roomvexa.
      </div>
      <div className="web-002-nav-header">
        <div className="web-002-wrap">
          <header className="web-002-nav">
            <Link className="web-002-brand" href="/website">
              <span className="web-002-mark" aria-hidden="true">
                R
              </span>
              Roomvexa
            </Link>

            <nav className="web-002-links" aria-label="About page navigation">
              <Link href="/website">Home</Link>
              <Link href="/about" aria-current="page">
                About
              </Link>
              <a href="#values">Our Approach</a>
              <a href="#journey">Our Journey</a>
              <a href="#contact">Contact</a>
            </nav>

            <Link
              className="web-002-btn web-002-primary web-002-nav-cta"
              href="/signup"
            >
              Get Started →
            </Link>

            <button
              type="button"
              className="web-002-menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              ☰
            </button>
          </header>

          <nav
            className={`web-002-mobile-nav ${
              mobileOpen ? "web-002-mobile-nav-open" : ""
            }`}
            aria-label="Mobile navigation"
          >
            <Link href="/website" onClick={closeMenu}>
              Home
            </Link>
            <Link href="/about" aria-current="page" onClick={closeMenu}>
              About
            </Link>
            <a href="#values" onClick={closeMenu}>
              Our Approach
            </a>
            <a href="#journey" onClick={closeMenu}>
              Our Journey
            </a>
            <a href="#contact" onClick={closeMenu}>
              Contact
            </a>
            <Link href="/signup" onClick={closeMenu}>
              Get Started →
            </Link>
          </nav>
        </div>
      </div>
    </>
  );
}
