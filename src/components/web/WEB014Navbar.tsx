"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip and responsive navigation bar for WEB-014 (/help-centre).
 * Desktop matches prototype appearance; mobile collapses into an accessible drawer with Log in.
 */
export function WEB014Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="web-014-announce">
        Need help exploring Roomvexa? Find answers or contact our team.
      </div>
      <nav
        className="web-014-nav"
        aria-label="Help Centre primary navigation"
      >
        <div className="web-014-wrap web-014-navin">
          <Link className="web-014-brand" href="/website">
            room<span>vexa</span>
          </Link>

          <div
            className={`web-014-links ${
              menuOpen ? "web-014-links-open" : ""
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
              className="web-014-mobile-only"
              href="/login"
              onClick={closeMenu}
            >
              Log in
            </Link>
          </div>

          <div className="web-014-actions">
            <Link
              className="web-014-btn web-014-btn-primary"
              href="/contact#demo-form"
              onClick={closeMenu}
            >
              Book a demo ↗
            </Link>
            <button
              type="button"
              className="web-014-menu"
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
