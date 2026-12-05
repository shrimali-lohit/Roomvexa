"use client";

import React, { useState } from "react";
import "./web-018.css";
import { WEB018Header } from "./WEB018Header";
import { WEB018IntroSection } from "./WEB018IntroSection";
import { WEB018VerifyCard } from "./WEB018VerifyCard";
import { WEB018Footer } from "./WEB018Footer";

/**
 * Isolated root composition for WEB-018 Email Verification (/verify-email).
 */
export function WEB018VerifyEmailPage() {
  const [activeStep, setActiveStep] = useState<2 | 3>(2);

  return (
    <div className="web-018-root">
      <WEB018Header />
      <main className="web-018-main">
        <WEB018IntroSection activeStep={activeStep} />
        <WEB018VerifyCard onVerified={() => setActiveStep(3)} />
      </main>
      <WEB018Footer />
    </div>
  );
}
