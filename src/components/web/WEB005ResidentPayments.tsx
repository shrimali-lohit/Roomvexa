import React from "react";

const PAYMENT_SNAPSHOT = [
  { label: "Monthly rent", value: "₹8,500", isBadge: false },
  { label: "Security deposit", value: "₹8,500", isBadge: false },
  { label: "Next due date", value: "05 Jan", isBadge: false },
  { label: "Payment status", value: "Paid", isBadge: true },
];

const PAYMENT_BENEFITS = [
  "Resident profile and stay details",
  "Rent, deposits and recurring charges",
  "Due and payment status visibility",
  "Resident communication history",
];

/**
 * Resident Account & Payment Workflows section for WEB-005 (/pg-hostel).
 */
export function WEB005ResidentPayments() {
  return (
    <section className="web-005-section web-005-alt">
      <div className="web-005-wrap web-005-split">
        <div className="web-005-visual">
          <div className="web-005-panel">
            <span className="web-005-tag">RESIDENT ACCOUNT</span>
            <h3 className="web-005-panel-title-spaced">
              Resident payment snapshot
            </h3>
            <div className="web-005-roomlist">
              {PAYMENT_SNAPSHOT.map((row) => (
                <div key={row.label} className="web-005-room">
                  <span>{row.label}</span>
                  {row.isBadge ? (
                    <span className="web-005-badge">{row.value}</span>
                  ) : (
                    <b>{row.value}</b>
                  )}
                </div>
              ))}
            </div>
            <p className="web-005-disclaimer">
              Sample values for visual illustration only.
            </p>
          </div>
        </div>

        <div>
          <span className="web-005-tag">RESIDENT &amp; PAYMENT WORKFLOWS</span>
          <h2>
            Keep resident details and{" "}
            <span className="web-005-grad">payment activity connected.</span>
          </h2>
          <p>
            Give authorized staff a consistent way to review resident
            information, payment schedules and important account activity.
          </p>
          <div className="web-005-benefits">
            {PAYMENT_BENEFITS.map((item) => (
              <div key={item} className="web-005-benefit">
                <span className="web-005-tick" aria-hidden="true">
                  ✓
                </span>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
