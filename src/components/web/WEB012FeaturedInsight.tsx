import React from "react";
import Link from "next/link";

const FEATURE_BAR_HEIGHTS = ["38%", "60%", "48%", "82%", "66%", "95%", "73%"];

/**
 * Featured sample insight showcase card for WEB-012 (/resources).
 */
export function WEB012FeaturedInsight() {
  return (
    <section className="web-012-section">
      <div className="web-012-wrap">
        <div className="web-012-sectionhead">
          <div>
            <div className="web-012-eyebrow">
              Editor&apos;s pick · Sample feature
            </div>
            <h2>Featured insight</h2>
            <p>A starting point for more organised property operations.</p>
          </div>
        </div>

        <div className="web-012-featured">
          <div className="web-012-feature-art">
            <div className="web-012-mock">
              <div className="web-012-mocktop">
                <b>PORTFOLIO OVERVIEW</b>
                <span>DEMO PREVIEW</span>
              </div>
              <div className="web-012-mocktitle">Property performance</div>
              <div className="web-012-bars" aria-hidden="true">
                {FEATURE_BAR_HEIGHTS.map((height, index) => (
                  <i key={index} style={{ height }} />
                ))}
              </div>
            </div>
          </div>

          <div className="web-012-feature-copy">
            <span className="web-012-tag">Property management</span>
            <h3>
              From scattered tasks to a clear property operations workflow
            </h3>
            <p>
              Explore how centralising property, unit, tenant, payment and
              maintenance information can help teams work with greater clarity.
            </p>
            <div className="web-012-meta">
              <span>Editorial sample</span>
              <span>•</span>
              <span>6 min read</span>
            </div>
            <Link className="web-012-read" href="/resources#articles">
              Explore the resource →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
