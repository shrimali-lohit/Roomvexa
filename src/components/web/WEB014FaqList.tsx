"use client";

import React, { useState } from "react";
import type { HelpTopicId } from "./WEB014TopicsGrid";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface FaqGroup {
  topic: Exclude<HelpTopicId, "all">;
  groupName: string;
  items: FaqItem[];
}

const FAQ_GROUPS: FaqGroup[] = [
  {
    topic: "product",
    groupName: "Product overview",
    items: [
      {
        id: "product-1",
        question: "What is Roomvexa?",
        answer:
          "Roomvexa is being designed as a property operations platform to help owners and teams organise property, unit, tenant or resident, lease or booking, payment and maintenance workflows.",
      },
      {
        id: "product-2",
        question: "Which property types does Roomvexa support?",
        answer:
          "The product experience is organised around residential properties, PG and hostels, student accommodation, vacation rentals and commercial properties. Confirm the availability of each module with the Roomvexa team.",
      },
      {
        id: "product-3",
        question: "Can I manage more than one property?",
        answer:
          "Multi-property portfolio management is part of the intended product experience. The available property limits may depend on the final plan and configuration.",
      },
    ],
  },
  {
    topic: "operations",
    groupName: "Property operations",
    items: [
      {
        id: "operations-1",
        question: "Can I track units, tenants and occupancy?",
        answer:
          "The product workflows are designed to organise property and unit records, tenant or resident information, occupancy status and related operational details.",
      },
      {
        id: "operations-2",
        question: "Can Roomvexa help manage rent and payments?",
        answer:
          "Payment and collection tracking is included in the product direction. Payment gateway availability, automated collection and reconciliation depend on the implemented configuration.",
      },
      {
        id: "operations-3",
        question: "Can maintenance requests be tracked?",
        answer:
          "Maintenance and work-order workflows are intended to help teams record issues, assign work, track progress and close requests. Exact role permissions should be confirmed against the deployed version.",
      },
    ],
  },
  {
    topic: "billing",
    groupName: "Plans & billing",
    items: [
      {
        id: "billing-1",
        question: "How much does Roomvexa cost?",
        answer:
          "Final public pricing, plan limits and commercial terms should be confirmed with the Roomvexa team. Contact sales for a quote based on your property portfolio and requirements.",
      },
      {
        id: "billing-2",
        question: "Can I change my plan later?",
        answer:
          "Plan changes and upgrade or downgrade rules need to follow the final published subscription policy. Please confirm the available options before purchase.",
      },
    ],
  },
  {
    topic: "security",
    groupName: "Data & access",
    items: [
      {
        id: "security-1",
        question: "Can different team members have different access?",
        answer:
          "Role-based access is part of the product design. The exact roles, permission boundaries and audit capabilities should be reviewed in the current product configuration.",
      },
      {
        id: "security-2",
        question: "How is customer data protected?",
        answer:
          "Security, privacy, hosting, backup and retention commitments must be documented in Roomvexa's approved security and privacy materials. Contact the team for current verified details.",
      },
    ],
  },
  {
    topic: "onboarding",
    groupName: "Getting started",
    items: [
      {
        id: "onboarding-1",
        question: "How do I get started with Roomvexa?",
        answer:
          "Start by sharing your property type, portfolio size and key workflows with the team. A product walkthrough can help establish fit and identify setup requirements.",
      },
      {
        id: "onboarding-2",
        question: "Can existing property data be imported?",
        answer:
          "Data migration options, supported formats and onboarding assistance need to be confirmed for your use case before implementation.",
      },
    ],
  },
  {
    topic: "integrations",
    groupName: "Integrations",
    items: [
      {
        id: "integrations-1",
        question:
          "Does Roomvexa integrate with payment and messaging providers?",
        answer:
          "Payment and communication integrations may be evaluated based on provider support, security, API access and configuration. Ask the team to confirm which integrations are currently live.",
      },
      {
        id: "integrations-2",
        question: "Can Roomvexa connect to other business tools?",
        answer:
          "API or integration requirements can be discussed with the team. Do not assume a specific third-party connection is available until it has been validated.",
      },
    ],
  },
  {
    topic: "support",
    groupName: "Support",
    items: [
      {
        id: "support-1",
        question: "How can I contact Roomvexa support?",
        answer:
          "Use the official contact page or the support channel provided with your account. Add verified email, phone and support-hour details here before the website goes live.",
      },
      {
        id: "support-2",
        question: "Where can I request a product demo?",
        answer:
          "Use the Book a Demo option on the website and share your property type and requirements so the walkthrough can focus on relevant workflows.",
      },
    ],
  },
];

interface WEB014FaqListProps {
  query: string;
  activeTopic: HelpTopicId;
}

/**
 * Searchable, topic-filtered 16-item FAQ accordion grouped across 7 categories (WEB-014).
 */
export function WEB014FaqList({ query, activeTopic }: WEB014FaqListProps) {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const normalizedQuery = query.trim().toLowerCase();

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const visibleGroups = FAQ_GROUPS.map((group) => {
    const topicMatches =
      activeTopic === "all" || activeTopic === group.topic;
    if (!topicMatches) {
      return { ...group, visibleItems: [] as FaqItem[] };
    }

    const visibleItems = group.items.filter((item) => {
      if (!normalizedQuery) return true;
      return (
        item.question.toLowerCase().includes(normalizedQuery) ||
        item.answer.toLowerCase().includes(normalizedQuery)
      );
    });

    return { ...group, visibleItems };
  }).filter((group) => group.visibleItems.length > 0);

  return (
    <section className="web-014-section web-014-section-faqs">
      <div className="web-014-wrap web-014-faqarea" id="web-014-faqarea">
        {visibleGroups.length > 0 ? (
          visibleGroups.map((group) => (
            <div
              key={group.topic}
              className="web-014-faqgroup"
              data-group={group.topic}
            >
              <h3 className="web-014-groupname">{group.groupName}</h3>
              {group.visibleItems.map((item) => {
                const isOpen = Boolean(openIds[item.id]);
                return (
                  <div
                    key={item.id}
                    className={`web-014-faqitem ${
                      isOpen ? "web-014-faqitem-open" : ""
                    }`}
                    data-topic={group.topic}
                  >
                    <button
                      type="button"
                      className="web-014-question"
                      aria-expanded={isOpen}
                      aria-controls={`${item.id}-answer`}
                      onClick={() => toggleItem(item.id)}
                    >
                      <span>{item.question}</span>
                      <span className="web-014-plus" aria-hidden="true">
                        +
                      </span>
                    </button>
                    <div
                      id={`${item.id}-answer`}
                      className="web-014-answer"
                      hidden={!isOpen}
                    >
                      {item.answer}
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        ) : (
          <div className="web-014-empty" id="web-014-empty">
            No matching questions. Try another keyword or choose All questions.
          </div>
        )}
      </div>
    </section>
  );
}
