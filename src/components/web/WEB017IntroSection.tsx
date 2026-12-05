import React from "react";

interface WEB017IntroSectionProps {
  activeStep?: 1 | 2 | 3;
  heading?: string;
  description?: string;
}

const RECOVERY_STEPS: { step: 1 | 2 | 3; label: string }[] = [
  { step: 1, label: "Verify email" },
  { step: 2, label: "Check inbox" },
  { step: 3, label: "Set new password" },
];

/**
 * Left intro column and three-step progress indicator for WEB-017.
 */
export function WEB017IntroSection({
  activeStep = 1,
  heading = "Let's get you back into your workspace.",
  description = "It happens. Enter the email address associated with your Roomvexa account and follow the secure reset instructions.",
}: WEB017IntroSectionProps) {
  return (
    <section className="web-017-intro">
      <div className="web-017-eyebrow">Account recovery</div>
      <h1>{heading}</h1>
      <p>{description}</p>
      <div className="web-017-steps" aria-label="Password recovery steps">
        {RECOVERY_STEPS.map(({ step, label }) => {
          const isCurrent = step === activeStep;
          const isCompleted = step < activeStep;
          const stepClass = isCurrent
            ? "web-017-step active"
            : isCompleted
              ? "web-017-step done"
              : "web-017-step";

          return (
            <div
              key={step}
              className={stepClass}
              aria-current={isCurrent ? "step" : undefined}
            >
              <i aria-hidden="true">{isCompleted ? "✓" : step}</i>
              <span>{label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
