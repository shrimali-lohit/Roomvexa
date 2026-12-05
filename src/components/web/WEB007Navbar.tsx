"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip and sticky responsive navigation bar for WEB-007 (/vacation-rental).
 */
export function WEB007Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="web-007-announcement">
        A clearer view of every stay, booking and property operation <b>→</b>
      </div>
      <header className="web-007-nav">
        <div className="web-007-wrap web-007-navinner">
          <Link className="web-007-brand" href="/website">
            room<span>vexa</span>
          </Link>

          <nav
            className={`web-007-navlinks ${
              menuOpen ? "web-007-navlinks-open" : ""
            }`}
            aria-label="Vacation rental navigation"
          >
            <Link href="/vacation-rental#capabilities" onClick={closeMenu}>
              Capabilities
            </Link>
            <Link href="/vacation-rental#calendar" onClick={closeMenu}>
              Availability
            </Link>
            <Link href="/vacation-rental#workflow" onClick={closeMenu}>
              How it works
            </Link>
            <Link href="/vacation-rental#faq" onClick={closeMenu}>
              FAQs
            </Link>
            <Link
              className="web-007-mobile-only"
              href="/vacation-rental#contact"
              onClick={closeMenu}
            >
              Talk to us
            </Link>
          </nav>

          <div className="web-007-actions">
            <Link
              className="web-007-btn web-007-btn-ghost"
              href="/vacation-rental#contact"
            >
              Talk to us
            </Link>
            <Link
              className="web-007-btn web-007-btn-primary"
              href="/vacation-rental#contact"
            >
              Book a demo
            </Link>
            <button
              type="button"
              className="web-007-menu"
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
