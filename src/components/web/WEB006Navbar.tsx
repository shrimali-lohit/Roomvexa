"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip and sticky responsive navigation bar for WEB-006 (/student-accommodation).
 */
export function WEB006Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="web-006-announcement">
        One connected platform for student housing operations <b>→</b>
      </div>
      <header className="web-006-nav">
        <div className="web-006-wrap web-006-nav-inner">
          <Link className="web-006-brand" href="/website">
            room<span>vexa</span>
          </Link>

          <nav
            className={`web-006-navlinks ${
              menuOpen ? "web-006-navlinks-open" : ""
            }`}
            aria-label="Student accommodation navigation"
          >
            <Link
              href="/student-accommodation#capabilities"
              onClick={closeMenu}
            >
              Capabilities
            </Link>
            <Link href="/student-accommodation#operations" onClick={closeMenu}>
              How it works
            </Link>
            <Link href="/student-accommodation#benefits" onClick={closeMenu}>
              Benefits
            </Link>
            <Link href="/student-accommodation#faq" onClick={closeMenu}>
              FAQs
            </Link>
            <Link
              className="web-006-mobile-only"
              href="/student-accommodation#contact"
              onClick={closeMenu}
            >
              Talk to us
            </Link>
          </nav>

          <div className="web-006-actions">
            <Link
              className="web-006-btn web-006-btn-ghost"
              href="/student-accommodation#contact"
            >
              Talk to us
            </Link>
            <Link
              className="web-006-btn web-006-btn-primary"
              href="/student-accommodation#contact"
            >
              Book a demo
            </Link>
            <button
              type="button"
              className="web-006-menu"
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
