"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip and responsive navigation bar with collapsible mobile drawer for WEB-012 (/resources).
 */
export function WEB012Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="web-012-announcement">
        A smarter way to manage every property in your portfolio
      </div>
      <nav className="web-012-nav" aria-label="Resources primary navigation">
        <div className="web-012-wrap web-012-navin">
          <Link className="web-012-brand" href="/website">
            room<span>vexa</span>
          </Link>

          <div
            className={`web-012-links ${
              menuOpen ? "web-012-links-open" : ""
            }`}
          >
            <Link href="/solutions" onClick={closeMenu}>
              Solutions
            </Link>
            <Link href="/features" onClick={closeMenu}>
              Features
            </Link>
            <Link href="/plans" onClick={closeMenu}>
              Pricing
            </Link>
            <Link href="/resources" onClick={closeMenu}>
              Resources
            </Link>
            <Link href="/about" onClick={closeMenu}>
              About
            </Link>
            <Link
              className="web-012-mobile-login"
              href="/login"
              onClick={closeMenu}
            >
              Log in
            </Link>
          </div>

          <div className="web-012-actions">
            <Link className="web-012-btn web-012-login" href="/login">
              Log in
            </Link>
            <a
              className="web-012-btn web-012-btn-primary"
              href="mailto:hello@roomvexa.com?subject=Roomvexa%20Demo"
            >
              Book a demo ↗
            </a>
            <button
              type="button"
              className="web-012-menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
            >
              ☰
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
