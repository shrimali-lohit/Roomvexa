import React from "react";

const LEASE_BENEFITS = [
  "Record lease dates and commercial terms",
  "Track upcoming expiry and renewal milestones",
  "Keep tenant and unit records connected",
  "Review lease status across buildings",
];

const SAMPLE_LEASES = [
  {
    tenant: "Orion Consulting",
    unitAndDate: "Unit 302 · 30 Jun 2027",
    status: "Active",
    isDue: false,
  },
  {
    tenant: "Northstar Retail",
    unitAndDate: "Unit 105 · 31 Jan 2027",
    status: "Renewal soon",
    isDue: true,
  },
  {
    tenant: "Vertex Studio",
    unitAndDate: "Unit 411 · 31 Mar 2028",
    status: "Active",
    isDue: false,
  },
  {
    tenant: "Bluepeak Labs",
    unitAndDate: "Unit 208 · 15 Dec 2026",
    status: "Expiring",
    isDue: true,
  },
];

/**
 * Lease lifecycle visibility & sample Lease Register section (#leases) for WEB-008.
 */
export function WEB008LeaseRegister() {
  return (
    <section className="web-008-section web-008-soft" id="leases">
      <div className="web-008-wrap web-008-split">
        <div>
          <div className="web-008-kicker">Lease lifecycle visibility</div>
          <h2>Stay ahead of lease dates and tenant commitments.</h2>
          <p className="web-008-sub">
            Keep key lease information accessible so your team can prepare for
            upcoming expiries, renewals and rent reviews.
          </p>
          <div className="web-008-checks">
            {LEASE_BENEFITS.map((item) => (
              <div key={item} className="web-008-check">
                <span className="web-008-tick" aria-hidden="true">
                  ✓
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="web-008-leasecard">
          <div className="web-008-leasehead">
            <span>Lease register</span>
            <span className="web-008-pill">Example records</span>
          </div>

          {SAMPLE_LEASES.map((row) => (
            <div key={row.tenant} className="web-008-lease">
              <b>{row.tenant}</b>
              <span>{row.unitAndDate}</span>
              <span
                className={`web-008-status web-008-lease-status-cell ${
                  row.isDue ? "web-008-status-due" : ""
                }`}
              >
                {row.status}
              </span>
            </div>
          ))}

          <div className="web-008-disclaimer">
            Sample lease register for layout demonstration.
          </div>
        </div>
      </div>
    </section>
  );
}
