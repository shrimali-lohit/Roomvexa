import React from "react";

const PROPERTY_TYPES = [
  { num: "01", label: "Residential" },
  { num: "02", label: "PG & Hostel" },
  { num: "03", label: "Student Living" },
  { num: "04", label: "Vacation Rental" },
  { num: "05", label: "Commercial" },
];

/**
 * Multiple Property Types — 5 category blocks section for WEB-002 (/about).
 */
export function WEB002PropertyTypes() {
  return (
    <section className="web-002-section web-002-alt">
      <div className="web-002-wrap">
        <div className="web-002-head">
          <span className="web-002-tag">
            ONE PLATFORM, MULTIPLE PROPERTY TYPES
          </span>
          <h2>
            Designed for diverse{" "}
            <span className="web-002-grad">property businesses.</span>
          </h2>
          <p>Explore the workflows Roomvexa is designed to support.</p>
        </div>

        <div className="web-002-stats">
          {PROPERTY_TYPES.map((item) => (
            <div key={item.num} className="web-002-stat">
              <b>{item.num}</b>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
