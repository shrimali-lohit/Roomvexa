"use client";

import React from "react";

export type HelpTopicId =
  | "all"
  | "product"
  | "operations"
  | "billing"
  | "security"
  | "onboarding"
  | "integrations"
  | "support";

interface TopicCard {
  id: HelpTopicId;
  icon: string;
  title: string;
  subtitle: string;
}

const TOPIC_CARDS: TopicCard[] = [
  {
    id: "all",
    icon: "✦",
    title: "All questions",
    subtitle: "Browse the full FAQ library",
  },
  {
    id: "product",
    icon: "▦",
    title: "Product overview",
    subtitle: "Platform and property types",
  },
  {
    id: "operations",
    icon: "⌂",
    title: "Property operations",
    subtitle: "Units, tenants and maintenance",
  },
  {
    id: "billing",
    icon: "₹",
    title: "Plans & billing",
    subtitle: "Pricing and subscriptions",
  },
  {
    id: "security",
    icon: "◇",
    title: "Data & access",
    subtitle: "Roles, access and information",
  },
  {
    id: "onboarding",
    icon: "↗",
    title: "Getting started",
    subtitle: "Setup and onboarding",
  },
  {
    id: "integrations",
    icon: "⤢",
    title: "Integrations",
    subtitle: "Connected tools and services",
  },
  {
    id: "support",
    icon: "?",
    title: "Support",
    subtitle: "Help and product questions",
  },
];

interface WEB014TopicsGridProps {
  activeTopic: HelpTopicId;
  onSelectTopic: (topic: HelpTopicId) => void;
}

/**
 * Eight topic filter cards for narrowing WEB-014 Help Centre FAQs (/help-centre).
 */
export function WEB014TopicsGrid({
  activeTopic,
  onSelectTopic,
}: WEB014TopicsGridProps) {
  return (
    <section className="web-014-section web-014-section-topics">
      <div className="web-014-wrap">
        <div className="web-014-head">
          <div className="web-014-eyebrow">Browse by topic</div>
          <h2>What do you need help with?</h2>
          <p>Choose a topic to narrow the frequently asked questions.</p>
        </div>

        <div
          className="web-014-topics"
          id="web-014-topics"
          role="group"
          aria-label="Filter FAQs by topic"
        >
          {TOPIC_CARDS.map((topic) => {
            const isActive = activeTopic === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                data-topic={topic.id}
                aria-pressed={isActive}
                className={`web-014-topic ${
                  isActive ? "web-014-topic-active" : ""
                }`}
                onClick={() => onSelectTopic(topic.id)}
              >
                <span className="web-014-ico" aria-hidden="true">
                  {topic.icon}
                </span>
                <b>{topic.title}</b>
                <small>{topic.subtitle}</small>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
