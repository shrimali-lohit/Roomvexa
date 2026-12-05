import React from "react";

interface ResourceFaqItem {
  question: string;
  answer: string;
}

const RESOURCE_FAQS: ResourceFaqItem[] = [
  {
    question: "Are these articles already published?",
    answer:
      "No. The cards show sample editorial topics and should be replaced with approved, published content before launch.",
  },
  {
    question: "Can I filter resources by property type?",
    answer:
      "Yes. The prototype includes working category filters and a keyword search for the sample resource cards.",
  },
  {
    question: "Will downloadable templates be available?",
    answer:
      "The page reserves space for future checklists and templates. Actual files should be added once they are ready.",
  },
  {
    question: "Does the newsletter form collect email addresses?",
    answer:
      "No. It is a front-end demonstration only and is not connected to a mailing-list service.",
  },
];

/**
 * Two-column resource hub FAQ grid for WEB-012 (/resources).
 */
export function WEB012FAQ() {
  return (
    <section className="web-012-section">
      <div className="web-012-wrap">
        <div className="web-012-sectionhead">
          <div>
            <div className="web-012-eyebrow">Help centre</div>
            <h2>Resource hub FAQs</h2>
          </div>
        </div>

        <div className="web-012-faq">
          {RESOURCE_FAQS.map((item) => (
            <article key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
