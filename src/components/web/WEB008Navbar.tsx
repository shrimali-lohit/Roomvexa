"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip and sticky responsive navigation bar for WEB-008 (/commercial).
 */
export function WEB008Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="web-008-announcement">
        A connected view of your commercial property portfolio <b>→</b>
      </div>
      <header className="web-008-nav">
        <div className="web-008-wrap web-008-navinner">
          <Link className="web-008-brand" href="/website">
            room<span>vexa</span>
          </Link>

          <nav
            className={`web-008-navlinks ${
              menuOpen ? "web-008-navlinks-open" : ""
            }`}
            aria-label="Commercial property navigation"
          >
            <Link href="/commercial#capabilities" onClick={closeMenu}>
              Capabilities
            </Link>
            <Link href="/commercial#leases" onClick={closeMenu}>
              Leases &amp; tenants
            </Link>
            <Link href="/commercial#operations" onClick={closeMenu}>
              Operations
            </Link>
            <Link href="/commercial#faq" onClick={closeMenu}>
              FAQs
            </Link>
            <Link
              className="web-008-mobile-only"
              href="/commercial#contact"
              onClick={closeMenu}
            >
              Talk to us
            </Link>
          </nav>

          <div className="web-008-actions">
            <Link
              className="web-008-btn web-008-btn-ghost"
              href="/commercial#contact"
            >
              Talk to us
            </Link>
            <Link
              className="web-008-btn web-008-btn-primary"
              href="/commercial#contact"
            >
              Book a demo
            </Link>
            <button
              type="button"
              className="web-008-menu"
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
