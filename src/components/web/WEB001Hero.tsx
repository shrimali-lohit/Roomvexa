import React from "react";
import Link from "next/link";

const CHART_BAR_HEIGHTS = ["35%", "52%", "45%", "68%", "58%", "82%", "95%"];
const CHART_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

const TRUST_SEGMENTS = [
  "Residential",
  "PG & Hostel",
  "Student Living",
  "Vacation Stays",
  "Commercial",
];

/**
 * Hero section with static illustrative portfolio preview & trust strip for WEB-001.
 */
export function WEB001Hero() {
  return (
    <>
      <section className="web-hero">
        <div className="web-container web-hero-grid">
          <div>
            <span className="web-eyebrow">
              ✦ All-in-one Property Management Platform
            </span>
            <h1>
              Manage Every Property. From One{" "}
              <span className="web-gradient">Powerful Platform.</span>
            </h1>
            <p className="web-lead">
              Simplify property operations, manage tenants and guests,
              streamline payments, and grow your property business with Roomvexa.
            </p>
            <div className="web-hero-actions">
              <Link className="web-btn web-btn-primary" href="/signup">
                Start Free Trial <span>→</span>
              </Link>
              <a className="web-btn web-btn-secondary" href="#demo">
                ▣ Book a Demo
              </a>
            </div>
            <div className="web-trust-points">
              <span>
                <b className="web-check">✓</b>No credit card required
              </span>
              <span>
                <b className="web-check">✓</b>Simple setup
              </span>
              <span>
                <b className="web-check">✓</b>Scale as you grow
              </span>
            </div>
          </div>

          <div className="web-dashboard-shell">
            <div className="web-dash">
              <aside className="web-dash-side" aria-hidden="true">
                <div className="web-brand">
                  <span className="web-brand-mark">R</span> Roomvexa
                </div>
                <div className="web-dash-item web-dash-item-active">
                  ▦ Dashboard
                </div>
                <div className="web-dash-item">⌂ Properties</div>
                <div className="web-dash-item">▤ Bookings</div>
                <div className="web-dash-item">♙ Tenants / Guests</div>
                <div className="web-dash-item">₹ Payments</div>
                <div className="web-dash-item">⚙ Operations</div>
                <div className="web-dash-item">▥ Reports</div>
              </aside>

              <div className="web-dash-main">
                <div className="web-dash-top">
                  <span className="web-dash-title">Portfolio Overview</span>
                  <span>All properties⌄ ●</span>
                </div>

                <div className="web-dash-kpis">
                  <div className="web-kpi">
                    <small>Total Properties</small>
                    <strong>48</strong>
                    <div className="web-positive">↑ 12% this month</div>
                  </div>
                  <div className="web-kpi">
                    <small>Occupancy</small>
                    <strong>87%</strong>
                    <div className="web-positive">↑ 5.4%</div>
                  </div>
                  <div className="web-kpi">
                    <small>Monthly Revenue</small>
                    <strong>₹12.4L</strong>
                    <div className="web-positive">↑ 8.2%</div>
                  </div>
                </div>

                <div className="web-dash-lower">
                  <div className="web-chart-card">
                    <b className="web-chart-heading">Revenue overview</b>
                    <div className="web-chart">
                      {CHART_BAR_HEIGHTS.map((height, idx) => (
                        <i
                          key={CHART_MONTHS[idx]}
                          className="web-bar"
                          style={{ height }}
                        />
                      ))}
                    </div>
                    <div className="web-chart-months">
                      {CHART_MONTHS.map((m) => (
                        <span key={m}>{m}</span>
                      ))}
                    </div>
                  </div>

                  <div className="web-occupancy">
                    <b className="web-chart-heading">Occupancy</b>
                    <div className="web-ring" />
                    <small className="web-occupancy-note">
                      Across portfolio
                    </small>
                  </div>
                </div>
              </div>
            </div>

            <div className="web-float-card web-float-one">
              ↻ Channel sync <span>Connected workflows</span>
            </div>
            <div className="web-float-card web-float-two">
              ✦ Smart automation <span>Less manual work</span>
            </div>
          </div>
        </div>
      </section>

      <section className="web-trust">
        <div className="web-container">
          <p>BUILT FOR PROPERTY BUSINESSES THAT WANT TO GROW</p>
          <div className="web-logos">
            {TRUST_SEGMENTS.map((segment) => (
              <span key={segment}>{segment}</span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
