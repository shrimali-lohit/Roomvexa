import React from "react";

const TEAM_ROLES = [
  "Owner / Admin — portfolio oversight",
  "Property Manager — daily operations",
  "Finance Team — payment visibility",
  "Maintenance Team — work coordination",
];

const COLLABORATION_BENEFITS = [
  "Clear responsibilities and workflows",
  "Relevant information for each role",
  "More consistent operational handoffs",
];

/**
 * Role-aware team collaboration section for WEB-004 (/residential).
 */
export function WEB004TeamCollaboration() {
  return (
    <section className="web-004-section">
      <div className="web-004-wrap web-004-split">
        <div className="web-004-visual">
          <div className="web-004-property">
            <span className="web-004-tag">FOR YOUR TEAM</span>
            <h3 className="web-004-team-title">
              A shared workspace for the people managing your properties.
            </h3>
            <div className="web-004-rows">
              {TEAM_ROLES.map((role) => (
                <div key={role} className="web-004-unit">
                  {role}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <span className="web-004-tag">TEAM COLLABORATION</span>
          <h2>
            Keep the right people{" "}
            <span className="web-004-grad">in the loop.</span>
          </h2>
          <p>
            Residential operations involve owners, managers, finance teams,
            maintenance staff and residents. Roomvexa&apos;s role-aware product
            approach is designed to help teams coordinate work with appropriate
            access.
          </p>
          <div className="web-004-benefits">
            {COLLABORATION_BENEFITS.map((item) => (
              <div key={item} className="web-004-benefit">
                <span className="web-004-tick" aria-hidden="true">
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
