"use client";

import React from "react";

export type ResourceCategory =
  | "all"
  | "residential"
  | "pg"
  | "vacation"
  | "commercial"
  | "operations"
  | "product";

interface FilterOption {
  id: ResourceCategory;
  label: string;
}

interface SampleResourceCard {
  id: string;
  categories: Exclude<ResourceCategory, "all">[];
  thumbClass: string;
  thumbLabel: string;
  tag: string;
  title: string;
  description: string;
  meta: string;
}

const FILTER_OPTIONS: FilterOption[] = [
  { id: "all", label: "All resources" },
  { id: "residential", label: "Residential" },
  { id: "pg", label: "PG & Hostel" },
  { id: "vacation", label: "Vacation rental" },
  { id: "commercial", label: "Commercial" },
  { id: "operations", label: "Operations" },
  { id: "product", label: "Product updates" },
];

const SAMPLE_CARDS: SampleResourceCard[] = [
  {
    id: "residential-checklist",
    categories: ["residential", "operations"],
    thumbClass: "web-012-t1",
    thumbLabel: "Residential operations",
    tag: "Residential",
    title:
      "A practical checklist for managing a residential property portfolio",
    description:
      "Key records and recurring workflows to keep property operations organised.",
    meta: "Sample topic · 5 min read",
  },
  {
    id: "pg-allocation",
    categories: ["pg", "operations"],
    thumbClass: "web-012-t2",
    thumbLabel: "PG & hostel",
    tag: "PG & Hostel",
    title: "Making room and bed allocation easier for PG operators",
    description:
      "Ideas for tracking availability, resident details, move-ins and move-outs.",
    meta: "Sample topic · 4 min read",
  },
  {
    id: "vacation-turnover",
    categories: ["vacation", "operations"],
    thumbClass: "web-012-t3",
    thumbLabel: "Vacation rental",
    tag: "Vacation rental",
    title:
      "Building a reliable guest turnover and housekeeping routine",
    description:
      "A repeatable approach to coordinating check-outs, cleaning and readiness.",
    meta: "Sample topic · 6 min read",
  },
  {
    id: "commercial-leases",
    categories: ["commercial", "residential"],
    thumbClass: "web-012-t4",
    thumbLabel: "Commercial property",
    tag: "Commercial",
    title:
      "What to keep track of across commercial leases and renewals",
    description:
      "Important dates, tenant records and lease information in one workflow.",
    meta: "Sample topic · 7 min read",
  },
  {
    id: "maintenance-workorder",
    categories: ["operations"],
    thumbClass: "web-012-t5",
    thumbLabel: "Maintenance",
    tag: "Operations",
    title:
      "A simple work-order process for faster maintenance follow-up",
    description:
      "From issue reporting to assignment, progress tracking and closure.",
    meta: "Sample topic · 5 min read",
  },
  {
    id: "product-dashboard",
    categories: ["product", "operations"],
    thumbClass: "web-012-t6",
    thumbLabel: "Product thinking",
    tag: "Product updates",
    title:
      "What a useful property management dashboard should bring together",
    description:
      "Explore the operational signals that can help teams prioritise their day.",
    meta: "Sample topic · 4 min read",
  },
];

interface WEB012ResourceLibraryProps {
  query: string;
  activeCategory: ResourceCategory;
  onCategoryChange: (category: ResourceCategory) => void;
}

/**
 * Filterable sample resource library grid and empty search state for WEB-012 (/resources#articles).
 */
export function WEB012ResourceLibrary({
  query,
  activeCategory,
  onCategoryChange,
}: WEB012ResourceLibraryProps) {
  const normalizedQuery = query.trim().toLowerCase();

  const matchingCards = SAMPLE_CARDS.filter((card) => {
    const matchesCategory =
      activeCategory === "all" || card.categories.includes(activeCategory);
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const searchableText = [
      card.thumbLabel,
      card.tag,
      card.title,
      card.description,
      card.meta,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });

  return (
    <section
      className="web-012-section web-012-section-library"
      id="articles"
    >
      <div className="web-012-wrap">
        <div className="web-012-sectionhead">
          <div>
            <div className="web-012-eyebrow">Explore the library</div>
            <h2>Latest resources &amp; guides</h2>
            <p>
              Browse sample editorial topics by property type or area of
              interest.
            </p>
          </div>
        </div>

        <div
          className="web-012-filters"
          id="web-012-filters"
          role="group"
          aria-label="Filter resources by category"
        >
          {FILTER_OPTIONS.map((option) => {
            const isActive = activeCategory === option.id;
            return (
              <button
                key={option.id}
                type="button"
                className={`web-012-filter ${
                  isActive ? "web-012-filter-active" : ""
                }`}
                aria-pressed={isActive}
                onClick={() => onCategoryChange(option.id)}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {matchingCards.length > 0 ? (
          <div className="web-012-grid" id="web-012-grid">
            {matchingCards.map((card) => (
              <article
                key={card.id}
                className="web-012-article"
                data-category={card.categories.join(" ")}
              >
                <div className={`web-012-thumb ${card.thumbClass}`}>
                  <span>{card.thumbLabel}</span>
                </div>
                <div className="web-012-articlebody">
                  <span className="web-012-tag">{card.tag}</span>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                  <div className="web-012-meta">{card.meta}</div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="web-012-empty" id="web-012-empty">
            No matching resources found. Try another search or category.
          </div>
        )}

        <p className="web-012-note">
          Content note: These are sample article concepts for the website
          prototype, not published Roomvexa articles.
        </p>
      </div>
    </section>
  );
}
