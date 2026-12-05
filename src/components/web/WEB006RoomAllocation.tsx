import React from "react";

const ALLOCATION_CHECKS = [
  "See room and bed status at a glance",
  "Allocate students based on available capacity",
  "Keep check-in, stay and move-out details organised",
  "Review occupancy across multiple properties",
];

const NORTH_HALL_ROOMS = [
  {
    name: "Room 201",
    detail: "2 beds · 2 occupied",
    status: "Full",
    vacant: false,
  },
  {
    name: "Room 202",
    detail: "2 beds · 1 occupied",
    status: "1 available",
    vacant: true,
  },
  {
    name: "Room 203",
    detail: "3 beds · 3 occupied",
    status: "Full",
    vacant: false,
  },
  {
    name: "Room 204",
    detail: "2 beds · 0 occupied",
    status: "Available",
    vacant: true,
  },
  {
    name: "Room 205",
    detail: "2 beds · 2 occupied",
    status: "Full",
    vacant: false,
  },
  {
    name: "Room 206",
    detail: "3 beds · 2 occupied",
    status: "1 available",
    vacant: true,
  },
];

/**
 * Room & bed allocation section (#capabilities) with North Hall Room Inventory visual.
 */
export function WEB006RoomAllocation() {
  return (
    <section className="web-006-section web-006-soft" id="capabilities">
      <div className="web-006-wrap web-006-split">
        <div>
          <div className="web-006-kicker">Allocation made clearer</div>
          <h2>Know what’s available before assigning a room.</h2>
          <p className="web-006-sub">
            A practical room and bed view helps teams check availability, avoid
            allocation clashes and understand occupancy by building or
            residence.
          </p>
          <div className="web-006-checklist">
            {ALLOCATION_CHECKS.map((item) => (
              <div key={item} className="web-006-check">
                <span className="web-006-tick" aria-hidden="true">
                  ✓
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="web-006-mock">
          <div className="web-006-mocktop">
            <span>North Hall · Room inventory</span>
            <span className="web-006-pill">Floor 2</span>
          </div>
          <div className="web-006-roomgrid">
            {NORTH_HALL_ROOMS.map((room) => (
              <div
                key={room.name}
                className={`web-006-room ${
                  room.vacant ? "web-006-room-vacant" : ""
                }`}
              >
                <b>{room.name}</b>
                <small>{room.detail}</small>
                <span>{room.status}</span>
              </div>
            ))}
          </div>
          <div className="web-006-disclaimer">Illustrative room inventory.</div>
        </div>
      </div>
    </section>
  );
}
