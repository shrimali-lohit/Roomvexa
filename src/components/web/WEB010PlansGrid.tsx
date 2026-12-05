import React from "react";
import Link from "next/link";

interface PlanPackage {
  name: string;
  description: string;
  priceLabel: string;
  priceTitle: string;
  priceSub: string;
  features: string[];
  ctaLabel: string;
  featured?: boolean;
  tag?: string;
}

const PLAN_PACKAGES: PlanPackage[] = [
  {
    name: "Starter",
    description:
      "For individual owners and small teams getting their operations organised.",
    priceLabel: "Pricing",
    priceTitle: "Request a quote",
    priceSub: "Based on your selected property workflow",
    features: [
      "Core property and unit records",
      "Tenant, resident or guest information",
      "Essential occupancy workflows",
      "Payment status tracking",
      "Basic operational overview",
      "Standard user access",
    ],
    ctaLabel: "Discuss Starter",
  },
  {
    name: "Growth",
    description:
      "For expanding portfolios that need connected teams and stronger operational visibility.",
    priceLabel: "Pricing",
    priceTitle: "Request a quote",
    priceSub: "Configured for your portfolio and team size",
    features: [
      "Everything in Starter",
      "Multi-property portfolio view",
      "Lease, booking or stay lifecycle workflows",
      "Maintenance and work-order tracking",
      "Operational reports and insights",
      "Expanded team roles and access",
    ],
    ctaLabel: "Discuss Growth →",
    featured: true,
    tag: "POPULAR CONFIGURATION",
  },
  {
    name: "Scale",
    description:
      "For larger operators with multiple teams, complex portfolios and tailored needs.",
    priceLabel: "Pricing",
    priceTitle: "Custom quote",
    priceSub: "Scope based on operational requirements",
    features: [
      "Everything in Growth",
      "Advanced portfolio configuration",
      "Role and workflow customisation",
      "Additional reporting requirements",
      "Integration scoping",
      "Dedicated onboarding discussion",
    ],
    ctaLabel: "Discuss Scale",
  },
];

/**
 * Three-tier proposed plan presentation section for WEB-010 (/plans).
 */
export function WEB010PlansGrid() {
  return (
    <section className="web-010-section" id="plans">
      <div className="web-010-wrap">
        <div className="web-010-center">
          <div className="web-010-kicker">Plans &amp; packages</div>
          <h2>A practical starting point for every stage</h2>
          <p className="web-010-sub">
            Explore the plan structure. We’ll help confirm the right
            configuration and provide a quote based on your requirements.
          </p>
        </div>

        <div className="web-010-plans">
          {PLAN_PACKAGES.map((plan) => (
            <article
              key={plan.name}
              className={`web-010-plan ${
                plan.featured ? "web-010-plan-featured" : ""
              }`}
            >
              {plan.tag ? <span className="web-010-tag">{plan.tag}</span> : null}
              <h3>{plan.name}</h3>
              <p className="web-010-desc">{plan.description}</p>
              <div className="web-010-pricebox">
                <small>{plan.priceLabel}</small>
                <strong>{plan.priceTitle}</strong>
                <span>{plan.priceSub}</span>
              </div>
              <ul>
                {plan.features.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <Link
                className={`web-010-btn ${
                  plan.featured ? "web-010-btn-primary" : "web-010-btn-ghost"
                }`}
                href="/plans#contact"
              >
                {plan.ctaLabel}
              </Link>
            </article>
          ))}
        </div>

        <p className="web-010-smallnote">
          Plan names and feature groupings are a proposed website presentation.
          Final entitlements, limits and prices must be confirmed before
          publication.
        </p>
      </div>
    </section>
  );
}
