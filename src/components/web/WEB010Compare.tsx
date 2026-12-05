import React from "react";

interface CompareRow {
  area: string;
  starter: string;
  growth: string;
  scale: string;
}

const COMPARE_ROWS: CompareRow[] = [
  {
    area: "Core property records",
    starter: "✓",
    growth: "✓",
    scale: "✓",
  },
  {
    area: "Tenant / resident / guest records",
    starter: "✓",
    growth: "✓",
    scale: "✓",
  },
  {
    area: "Occupancy workflows",
    starter: "Essential",
    growth: "Expanded",
    scale: "Configured",
  },
  {
    area: "Multi-property visibility",
    starter: "Discuss",
    growth: "✓",
    scale: "✓",
  },
  {
    area: "Maintenance & work orders",
    starter: "Discuss",
    growth: "✓",
    scale: "✓",
  },
  {
    area: "Operational reporting",
    starter: "Basic",
    growth: "Expanded",
    scale: "Configured",
  },
  {
    area: "Integrations & custom workflows",
    starter: "—",
    growth: "Scoped",
    scale: "Scoped",
  },
  {
    area: "Onboarding support",
    starter: "Standard",
    growth: "Guided",
    scale: "Tailored",
  },
];

function CompareCell({ value }: { value: string }) {
  if (value === "✓") {
    return <td className="web-010-yes">✓</td>;
  }
  return <td>{value}</td>;
}

/**
 * Scrollable comparison matrix summarizing the proposed WEB-010 plan framework.
 */
export function WEB010Compare() {
  return (
    <section className="web-010-section" id="compare">
      <div className="web-010-wrap">
        <div className="web-010-center">
          <div className="web-010-kicker">Plan comparison</div>
          <h2>Compare the plan framework</h2>
          <p className="web-010-sub">
            Use this overview to identify the configuration worth discussing
            with the Roomvexa team.
          </p>
        </div>

        <div className="web-010-compare">
          <table>
            <thead>
              <tr>
                <th>Capability area</th>
                <th>Starter</th>
                <th>Growth</th>
                <th>Scale</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row.area}>
                  <td>{row.area}</td>
                  <CompareCell value={row.starter} />
                  <CompareCell value={row.growth} />
                  <CompareCell value={row.scale} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="web-010-smallnote">
          This comparison is a proposed packaging framework, not a final
          contractual feature matrix.
        </p>
      </div>
    </section>
  );
}
