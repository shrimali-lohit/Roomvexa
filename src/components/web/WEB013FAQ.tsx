import React from "react";

interface ContactFaq {
  question: string;
  answer: string;
}

const CONTACT_FAQS: ContactFaq[] = [
  {
    question: "Is the product demo personalised?",
    answer:
      "The intended sales workflow is to tailor the walkthrough to the property type and needs shared in the enquiry.",
  },
  {
    question: "Can I enquire for multiple property types?",
    answer:
      "Yes. Select “Mixed portfolio” and describe your property mix in the requirements field.",
  },
  {
    question: "Do I need to prepare anything?",
    answer:
      "A rough idea of your property count, units and current processes is helpful, but not required for an initial conversation.",
  },
  {
    question: "Is this form connected to the sales team?",
    answer:
      "No. This prototype validates the form in the browser only. A secure backend, CRM routing and privacy notice are required before launch.",
  },
];

/**
 * Two-column contact FAQ grid for WEB-013 (/contact).
 */
export function WEB013FAQ() {
  return (
    <section className="web-013-faq">
      <div className="web-013-wrap">
        <div className="web-013-eyebrow">Before you contact us</div>
        <h2>Frequently asked questions</h2>

        <div className="web-013-faqgrid">
          {CONTACT_FAQS.map((item) => (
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
