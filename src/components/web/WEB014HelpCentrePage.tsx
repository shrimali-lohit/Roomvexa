"use client";

import React, { useState } from "react";
import "./web-014.css";
import { WEB014Navbar } from "./WEB014Navbar";
import { WEB014Hero } from "./WEB014Hero";
import { WEB014TopicsGrid, type HelpTopicId } from "./WEB014TopicsGrid";
import { WEB014FaqList } from "./WEB014FaqList";
import { WEB014SupportCTA } from "./WEB014SupportCTA";
import { WEB014Footer } from "./WEB014Footer";

/**
 * Isolated root page composition for WEB-014 FAQ & Help Centre (/help-centre)
 * managing shared keyword search and active topic filter state.
 */
export function WEB014HelpCentrePage() {
  const [query, setQuery] = useState("");
  const [activeTopic, setActiveTopic] = useState<HelpTopicId>("all");

  const handleClear = () => {
    setQuery("");
    setActiveTopic("all");
  };

  return (
    <div className="web-014-root">
      <WEB014Navbar />
      <WEB014Hero
        query={query}
        onQueryChange={setQuery}
        onClear={handleClear}
      />
      <main>
        <WEB014TopicsGrid
          activeTopic={activeTopic}
          onSelectTopic={setActiveTopic}
        />
        <WEB014FaqList query={query} activeTopic={activeTopic} />
        <WEB014SupportCTA />
      </main>
      <WEB014Footer />
    </div>
  );
}
