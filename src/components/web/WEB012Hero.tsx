"use client";

import React from "react";

interface WEB012HeroProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearchSubmit: () => void;
}

/**
 * Resources & Insights hero section with live keyword search box (WEB-012).
 */
export function WEB012Hero({
  query,
  onQueryChange,
  onSearchSubmit,
}: WEB012HeroProps) {
  return (
    <header className="web-012-hero">
      <div className="web-012-wrap">
        <div className="web-012-eyebrow">Roomvexa resources</div>
        <h1>Ideas to help you manage properties better.</h1>
        <p>
          Practical guides, product insights and helpful perspectives for
          property owners and operators building smoother day-to-day
          operations.
        </p>
        <form
          className="web-012-searchbox"
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
        >
          <input
            id="web-012-search"
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search guides, topics and insights..."
            aria-label="Search resources"
          />
          <button id="web-012-search-btn" type="submit">
            Search
          </button>
        </form>
      </div>
    </header>
  );
}
