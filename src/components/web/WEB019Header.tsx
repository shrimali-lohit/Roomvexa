import React from "react";
import Link from "next/link";

interface WEB019HeaderProps {
  currentStep: number;
}

/**
 * Minimal top bar with Roomvexa brand and current onboarding step counter for WEB-019 (/workspace-setup).
 */
export function WEB019Header({ currentStep }: WEB019HeaderProps) {
  return (
    <header className="web-019-top">
      <div className="web-019-wrap web-019-topin">
        <Link className="web-019-brand" href="/website">
          room<span>vexa</span>
        </Link>
        <div className="web-019-topmeta">
          Workspace setup · <span id="web-019-step-count">Step {currentStep} of 3</span>
        </div>
      </div>
    </header>
  );
}
