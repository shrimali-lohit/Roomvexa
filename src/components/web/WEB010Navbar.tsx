"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip and sticky responsive navigation bar for WEB-010 (/plans).
 */
export function WEB010Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="web-010-announcement">
        Flexible plans for the way you manage property <b>→</b>
      </div>
      <header className="web-010-nav">
        <div className="web-010-wrap web-010-navinner">
          <Link className="web-010-brand" href="/website">
            room<span>vexa</span>
          </Link>

          <nav
            className={`web-010-navlinks ${
              menuOpen ? "web-010-navlinks-open" : ""
            }`}
            aria-label="Pricing and plans navigation"
          >
            <Link href="/plans#plans" onClick={closeMenu}>
              Plans
            </Link>
            <Link href="/plans#addons" onClick={closeMenu}>
              Add-ons
            </Link>
            <Link href="/plans#compare" onClick={closeMenu}>
              Compare
            </Link>
            <Link href="/plans#faq" onClick={closeMenu}>
              FAQs
            </Link>
            <Link
              className="web-010-mobile-only"
              href="/plans#contact"
              onClick={closeMenu}
            >
              Talk to us
            </Link>
          </nav>

          <div className="web-010-actions">
            <Link
              className="web-010-btn web-010-btn-ghost"
              href="/plans#contact"
            >
              Talk to us
            </Link>
            <Link
              className="web-010-btn web-010-btn-primary"
              href="/plans#contact"
            >
              Get a quote
            </Link>
            <button
              type="button"
              className="web-010-menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
            >
              ☰
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
