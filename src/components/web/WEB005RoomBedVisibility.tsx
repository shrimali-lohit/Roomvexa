import React from "react";

const VISIBILITY_BENEFITS = [
  "View availability by property, building and room",
  "Track bed-level assignments",
  "Monitor check-in and planned move-out",
  "Keep occupancy information organized",
];

const ROOM_RECORDS = [
  { label: "Room A-101 · 3 beds", status: "2 Occupied", vacant: false },
  { label: "Room A-102 · 3 beds", status: "1 Available", vacant: true },
  { label: "Room A-103 · 4 beds", status: "4 Occupied", vacant: false },
  { label: "Room A-104 · 2 beds", status: "2 Available", vacant: true },
];

/**
 * Room & Bed Visibility and Room Allocation Preview section for WEB-005 (/pg-hostel).
 */
export function WEB005RoomBedVisibility() {
  return (
    <section className="web-005-section">
      <div className="web-005-wrap web-005-split">
        <div>
          <span className="web-005-tag">ROOM &amp; BED VISIBILITY</span>
          <h2>
            Know which beds are occupied, vacant or{" "}
            <span className="web-005-grad">ready to assign.</span>
          </h2>
          <p>
            Get a structured view of room capacity and resident allocation. Help
            your team make informed placement decisions and reduce manual
            tracking.
          </p>
          <div className="web-005-benefits">
            {VISIBILITY_BENEFITS.map((item) => (
              <div key={item} className="web-005-benefit">
                <span className="web-005-tick" aria-hidden="true">
                  ✓
                </span>
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="web-005-visual">
          <div className="web-005-panel">
            <h3>Room allocation preview</h3>
            <div className="web-005-roomlist">
              {ROOM_RECORDS.map((room) => (
                <div key={room.label} className="web-005-room">
                  <b>{room.label}</b>
                  <span
                    className={`web-005-badge ${
                      room.vacant ? "web-005-badge-vacant" : ""
                    }`}
                  >
                    {room.status}
                  </span>
                </div>
              ))}
            </div>
            <p className="web-005-disclaimer">
              Illustrative room and bed records.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
