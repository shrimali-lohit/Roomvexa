"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip and responsive navigation bar for WEB-013 (/contact).
 * Preserves desktop prototype appearance (Book a demo primary CTA, no desktop Log in)
 * with a collapsible mobile drawer exposing all primary links + Log in.
 */
export function WEB013Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="web-013-announce">
        Have questions about managing your properties? Let&apos;s talk.
      </div>
      <nav className="web-013-nav" aria-label="Contact primary navigation">
        <div className="web-013-wrap web-013-navin">
          <Link className="web-013-brand" href="/website">
            room<span>vexa</span>
          </Link>

          <div
            className={`web-013-links ${
              menuOpen ? "web-013-links-open" : ""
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
              className="web-013-mobile-only"
              href="/login"
              onClick={closeMenu}
            >
              Log in
            </Link>
          </div>

          <div className="web-013-actions">
            <Link
              className="web-013-btn web-013-btn-primary"
              href="/contact#demo-form"
              onClick={closeMenu}
            >
              Book a demo ↗
            </Link>
            <button
              type="button"
              className="web-013-menu"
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
