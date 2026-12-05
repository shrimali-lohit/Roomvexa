import React from "react";

const CAPABILITY_ROWS = [
  { icon: "⌂", label: "Properties, buildings & units" },
  { icon: "♙", label: "Tenants, guests & applicants" },
  { icon: "₹", label: "Payments, invoices & finance" },
  { icon: "⚙", label: "Maintenance & operations" },
  { icon: "▥", label: "Reports, insights & automation" },
];

/**
 * Connected operational foundation & shared capabilities section for WEB-003 (/solutions).
 */
export function WEB003Platform() {
  return (
    <section className="web-003-section" id="approach">
      <div className="web-003-wrap web-003-wide">
        <div>
          <span className="web-003-tag">A CONNECTED WAY TO WORK</span>
          <h2>
            Different properties.{" "}
            <span className="web-003-grad">One operational foundation.</span>
          </h2>
          <p>
            Roomvexa is designed to give property teams a consistent foundation
            for managing spaces, people, money and services, while allowing each
            property model to use the workflows relevant to its operations.
          </p>
          <p>
            Use the platform to bring day-to-day work into a shared view and
            make important information easier for your team to access.
          </p>
        </div>

        <div className="web-003-panel">
          <h3>Shared platform capabilities</h3>
          <div className="web-003-rows">
            {CAPABILITY_ROWS.map((row) => (
              <div key={row.label} className="web-003-row">
                <span className="web-003-ico" aria-hidden="true">
                  {row.icon}
                </span>
                {row.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
