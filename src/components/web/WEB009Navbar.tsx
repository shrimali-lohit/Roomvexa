"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip and sticky responsive navigation bar for WEB-009 (/features).
 */
export function WEB009Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="web-009-announcement">
        Explore the connected tools behind better property operations <b>→</b>
      </div>
      <header className="web-009-nav">
        <div className="web-009-wrap web-009-navinner">
          <Link className="web-009-brand" href="/website">
            room<span>vexa</span>
          </Link>

          <nav
            className={`web-009-navlinks ${
              menuOpen ? "web-009-navlinks-open" : ""
            }`}
            aria-label="Features navigation"
          >
            <Link href="/features#property" onClick={closeMenu}>
              Property operations
            </Link>
            <Link href="/features#finance" onClick={closeMenu}>
              Finance
            </Link>
            <Link href="/features#teams" onClick={closeMenu}>
              Teams &amp; insights
            </Link>
            <Link href="/features#contact" onClick={closeMenu}>
              Contact
            </Link>
            <Link
              className="web-009-mobile-only"
              href="/features#contact"
              onClick={closeMenu}
            >
              Talk to us
            </Link>
          </nav>

          <div className="web-009-actions">
            <Link
              className="web-009-btn web-009-btn-ghost"
              href="/features#contact"
            >
              Talk to us
            </Link>
            <Link
              className="web-009-btn web-009-btn-primary"
              href="/features#contact"
            >
              Book a demo
            </Link>
            <button
              type="button"
              className="web-009-menu"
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
