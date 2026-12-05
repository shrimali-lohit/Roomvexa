"use client";

import React, { useState } from "react";
import "./web-012.css";
import { WEB012Navbar } from "./WEB012Navbar";
import { WEB012Hero } from "./WEB012Hero";
import { WEB012FeaturedInsight } from "./WEB012FeaturedInsight";
import {
  WEB012ResourceLibrary,
  type ResourceCategory,
} from "./WEB012ResourceLibrary";
import { WEB012ResourceCTA } from "./WEB012ResourceCTA";
import { WEB012Newsletter } from "./WEB012Newsletter";
import { WEB012FAQ } from "./WEB012FAQ";
import { WEB012Footer } from "./WEB012Footer";

/**
 * Isolated root page composition for WEB-012 Resources & Insights (/resources)
 * sharing single client search & category state between the hero and resource library.
 */
export function WEB012ResourcesPage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<ResourceCategory>("all");

  const handleSearchSubmit = () => {
    const articlesEl = document.getElementById("articles");
    if (articlesEl) {
      articlesEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="web-012-root">
      <WEB012Navbar />
      <WEB012Hero
        query={query}
        onQueryChange={setQuery}
        onSearchSubmit={handleSearchSubmit}
      />
      <main>
        <WEB012FeaturedInsight />
        <WEB012ResourceLibrary
          query={query}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />
        <WEB012ResourceCTA />
        <WEB012Newsletter />
        <WEB012FAQ />
      </main>
      <WEB012Footer />
    </div>
  );
}
