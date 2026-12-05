import React from "react";

interface WEB019ProgressBarProps {
  currentStepIndex: 0 | 1 | 2;
  completed?: boolean;
}

const PROGRESS_ITEMS = [
  "Business details",
  "Property profile",
  "Review setup",
] as const;

/**
 * Three-step progress indicator for WEB-019 (/workspace-setup).
 */
export function WEB019ProgressBar({
  currentStepIndex,
  completed = false,
}: WEB019ProgressBarProps) {
  return (
    <div className="web-019-progress" aria-label="Workspace setup steps">
      {PROGRESS_ITEMS.map((label, index) => {
        const isDone = completed ? index <= currentStepIndex : index < currentStepIndex;
        const isActive = !completed && index === currentStepIndex;
        const cls = isDone
          ? "web-019-prog done"
          : isActive
            ? "web-019-prog active"
            : "web-019-prog";

        return (
          <div
            key={label}
            className={cls}
            data-progress={index}
            aria-current={isActive ? "step" : undefined}
          >
            <i aria-hidden="true">{isDone ? "✓" : index + 1}</i>
            <span>{label}</span>
          </div>
        );
      })}
    </div>
  );
}
