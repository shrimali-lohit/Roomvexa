"use client";

import React, { useState } from "react";
import Link from "next/link";

/**
 * Announcement strip and sticky responsive navigation bar for WEB-011 (/integrations).
 */
export function WEB011Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="web-011-announcement">
        Extend your property workflows with the tools you need <b>→</b>
      </div>
      <header className="web-011-nav">
        <div className="web-011-wrap web-011-navinner">
          <Link className="web-011-brand" href="/website">
            room<span>vexa</span>
          </Link>

          <nav
            className={`web-011-navlinks ${
              menuOpen ? "web-011-navlinks-open" : ""
            }`}
            aria-label="Add-ons and integrations navigation"
          >
            <Link href="/integrations#addons" onClick={closeMenu}>
              Add-ons
            </Link>
            <Link href="/integrations#integrations" onClick={closeMenu}>
              Integrations
            </Link>
            <Link href="/integrations#setup" onClick={closeMenu}>
              How it works
            </Link>
            <Link href="/integrations#faq" onClick={closeMenu}>
              FAQs
            </Link>
            <Link
              className="web-011-mobile-only"
              href="/integrations#contact"
              onClick={closeMenu}
            >
              Talk to us
            </Link>
          </nav>

          <div className="web-011-actions">
            <Link
              className="web-011-btn web-011-btn-ghost"
              href="/integrations#contact"
            >
              Talk to us
            </Link>
            <Link
              className="web-011-btn web-011-btn-primary"
              href="/integrations#contact"
            >
              Discuss requirements
            </Link>
            <button
              type="button"
              className="web-011-menu"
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
