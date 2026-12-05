import React from "react";
import Link from "next/link";

interface ConceptConnector {
  logo: string;
  label: string;
  sublabel: string;
}

const CONCEPT_CONNECTORS: ConceptConnector[] = [
  { logo: "₹", label: "Payments", sublabel: "Gateway options" },
  { logo: "✉", label: "Messaging", sublabel: "Email & alerts" },
  { logo: "W", label: "WhatsApp", sublabel: "Business messaging" },
  { logo: "📊", label: "Analytics", sublabel: "Reporting tools" },
  { logo: "⚙", label: "Automation", sublabel: "Workflow tools" },
  { logo: "API", label: "Custom API", sublabel: "Technical connections" },
];

/**
 * Hero section with concept integration panel for WEB-011 (/integrations).
 */
export function WEB011Hero() {
  return (
    <section className="web-011-hero">
      <div className="web-011-wrap web-011-hero-grid">
        <div>
          <span className="web-011-eyebrow">🔌 Add-ons &amp; integrations</span>
          <h1>
            Connect the tools that keep your <em>business moving.</em>
          </h1>
          <p className="web-011-lead">
            Extend your Roomvexa workspace with optional capabilities and
            integrations scoped around your property operations, team and
            existing technology stack.
          </p>
          <div className="web-011-hero-buttons">
            <Link
              className="web-011-btn web-011-btn-primary"
              href="/integrations#contact"
            >
              Discuss your requirements →
            </Link>
            <Link
              className="web-011-btn web-011-btn-ghost"
              href="/integrations#integrations"
            >
              Explore integrations
            </Link>
          </div>
          <div className="web-011-micro">
            Integration availability depends on provider support, technical
            scope and product configuration.
          </div>
        </div>

        <div className="web-011-integration-panel">
          <div className="web-011-panelhead">
            <span>Connected operations · Concept view</span>
            <span className="web-011-pill">Extensible setup</span>
          </div>
          <div className="web-011-connectors">
            {CONCEPT_CONNECTORS.map((connector) => (
              <div key={connector.label} className="web-011-connector">
                <div className="web-011-logo" aria-hidden="true">
                  {connector.logo}
                </div>
                <b>{connector.label}</b>
                <small>{connector.sublabel}</small>
              </div>
            ))}
          </div>
          <div className="web-011-panelnote">
            Illustrative integration categories—not a statement that every
            provider is currently connected or available.
          </div>
        </div>
      </div>
    </section>
  );
}
