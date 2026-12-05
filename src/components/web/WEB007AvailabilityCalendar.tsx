import React from "react";

const CALENDAR_BENEFITS = [
  "Review property availability by date",
  "Spot arrival and departure overlaps",
  "Plan cleaning and property preparation",
  "Keep upcoming stays visible to the team",
];

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const BOOKED_DATES = new Set([2, 3, 4, 9, 10, 15, 16, 17, 24, 25]);
const TURNOVER_DATES = new Set([5, 13, 22]);

const SAMPLE_MONTH_DATES = Array.from({ length: 28 }, (_, idx) => {
  const day = idx + 1;
  const state = BOOKED_DATES.has(day)
    ? "booked"
    : TURNOVER_DATES.has(day)
      ? "turnover"
      : "available";
  return { day, state };
});

/**
 * Consolidated availability calendar section (#calendar) for WEB-007 (/vacation-rental).
 */
export function WEB007AvailabilityCalendar() {
  return (
    <section className="web-007-section web-007-soft" id="calendar">
      <div className="web-007-wrap web-007-split">
        <div>
          <div className="web-007-kicker">Availability at a glance</div>
          <h2>See what’s booked—and what needs attention.</h2>
          <p className="web-007-sub">
            A consolidated calendar helps your team understand upcoming
            arrivals, departures and preparation windows across the portfolio.
          </p>
          <div className="web-007-checks">
            {CALENDAR_BENEFITS.map((item) => (
              <div key={item} className="web-007-check">
                <span className="web-007-tick" aria-hidden="true">
                  ✓
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="web-007-calendar">
          <div className="web-007-calhead">
            <span>Property availability · Sample month</span>
            <span className="web-007-calarrows" aria-hidden="true">
              ‹ &nbsp; ›
            </span>
          </div>

          <div className="web-007-calgrid">
            {WEEKDAYS.map((day) => (
              <div key={day} className="web-007-day">
                {day}
              </div>
            ))}
            {SAMPLE_MONTH_DATES.map((item) => (
              <div
                key={item.day}
                className={`web-007-date ${
                  item.state === "booked"
                    ? "web-007-booked"
                    : item.state === "turnover"
                      ? "web-007-turnover"
                      : ""
                }`}
              >
                {item.day}
              </div>
            ))}
          </div>

          <div className="web-007-legend">
            <span>
              <i className="web-007-dot" aria-hidden="true" />
              Booked
            </span>
            <span>
              <i
                className="web-007-dot web-007-dot-gold"
                aria-hidden="true"
              />
              Turnover / preparation
            </span>
            <span>○ Available</span>
          </div>

          <div className="web-007-disclaimer">
            Illustrative calendar; not live availability.
          </div>
        </div>
      </div>
    </section>
  );
}
