import React from "react";

interface WEB018IntroSectionProps {
  activeStep?: 2 | 3;
}

const VERIFY_STEPS: { step: 1 | 2 | 3; label: string }[] = [
  { step: 1, label: "Create account" },
  { step: 2, label: "Verify email" },
  { step: 3, label: "Open workspace" },
];

/**
 * Left intro column and three-step progress indicator for WEB-018 (/verify-email).
 */
export function WEB018IntroSection({ activeStep = 2 }: WEB018IntroSectionProps) {
  return (
    <section className="web-018-intro">
      <div className="web-018-eyebrow">Verify your email</div>
      <h1>One quick step to secure your workspace.</h1>
      <p>
        Confirm that you own your email address. Email verification helps
        protect your Roomvexa account and keeps important workspace updates
        connected to you.
      </p>

      <div className="web-018-steps" aria-label="Account verification steps">
        {VERIFY_STEPS.map(({ step, label }) => {
          const isCompleted = step < activeStep;
          const isCurrent = step === activeStep;
          const stepClass = isCurrent
            ? "web-018-step active"
            : isCompleted
              ? "web-018-step done"
              : "web-018-step";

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
