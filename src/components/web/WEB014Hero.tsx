"use client";

import React from "react";

interface WEB014HeroProps {
  query: string;
  onQueryChange: (value: string) => void;
  onClear: () => void;
}

/**
 * Help Centre hero section with live keyword search and Clear reset control (WEB-014).
 */
export function WEB014Hero({
  query,
  onQueryChange,
  onClear,
}: WEB014HeroProps) {
  return (
    <header className="web-014-hero">
      <div className="web-014-wrap">
        <div className="web-014-eyebrow">Help centre</div>
        <h1>How can we help?</h1>
        <p>
          Find answers to common questions about Roomvexa, property workflows,
          plans and getting started.
        </p>

        <div className="web-014-search">
          <input
            id="web-014-search"
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search a question or topic..."
            aria-label="Search FAQs"
          />
          <button id="web-014-clear" type="button" onClick={onClear}>
            Clear
          </button>
        </div>
      </div>
    </header>
  );
}
