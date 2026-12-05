"use client";

import React, { useState } from "react";

const FAQS = [
  {
    question: "What types of properties can I manage with Roomvexa?",
    answer:
      "Roomvexa is designed for residential properties, PGs and hostels, student accommodation, vacation rentals and commercial properties.",
  },
  {
    question: "Can my team use Roomvexa together?",
    answer:
      "The platform is designed around property teams and role-based workflows. Available roles and permissions depend on your configured plan and product setup.",
  },
  {
    question: "Does Roomvexa support payments and maintenance?",
    answer:
      "Roomvexa's product direction includes payment tracking and maintenance workflows. Specific payment gateways and capabilities should be confirmed against the enabled integrations.",
  },
  {
    question: "How do I learn which plan is right for my business?",
    answer:
      "Review the pricing page or contact the Roomvexa team for a walkthrough based on your property type and operational needs.",
  },
];

/**
 * Interactive FAQ accordion + bottom demo CTA section for WEB-001.
 */
export function WEB001FAQ() {
  const [openIndices, setOpenIndices] = useState<number[]>([]);

  const toggleItem = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  return (
    <>
      <section className="web-section" id="resources">
        <div className="web-container">
          <div className="web-section-head">
            <span className="web-eyebrow">Questions, answered</span>
            <h2>
              Frequently Asked{" "}
              <span className="web-gradient">Questions</span>
            </h2>
            <p>Learn more about getting started with Roomvexa.</p>
          </div>
          <div className="web-faq">
            {FAQS.map((faq, idx) => {
              const isOpen = openIndices.includes(idx);
              return (
                <div
                  key={faq.question}
                  className={`web-faq-item ${
                    isOpen ? "web-faq-item-open" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="web-faq-q"
                    aria-expanded={isOpen}
                    onClick={() => toggleItem(idx)}
                  >
                    <span>{faq.question}</span>
                    <span className="web-plus">+</span>
                  </button>
                  <div className="web-faq-a">{faq.answer}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="web-section web-section-alt" id="demo">
        <div className="web-container" id="get-started">
          <div className="web-section-head">
            <span className="web-eyebrow">Take the next step</span>
            <h2>
              Make Property Management{" "}
              <span className="web-gradient">Feel Simpler.</span>
            </h2>
            <p>
              Explore how Roomvexa can bring your property workflows into one
              connected platform.
            </p>
            <div className="web-hero-actions web-final-actions">
              <a
                className="web-btn web-btn-primary"
                href="mailto:hello@roomvexa.com?subject=Roomvexa%20Demo%20Request"
              >
                Request a Demo →
              </a>
              <a className="web-btn web-btn-secondary" href="#solutions">
                Explore Solutions
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
