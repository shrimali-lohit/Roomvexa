"use client";

import React, { useState } from "react";
import "./web-017.css";
import { WEB017Header } from "./WEB017Header";
import { WEB017IntroSection } from "./WEB017IntroSection";
import { WEB017RecoveryCard } from "./WEB017RecoveryCard";
import { WEB017Footer } from "./WEB017Footer";

/**
 * Isolated root composition for WEB-017 Forgot Password (/forgot-password).
 */
export function WEB017ForgotPasswordPage() {
  const [activeStep, setActiveStep] = useState<1 | 2>(1);

  return (
    <div className="web-017-root">
      <WEB017Header />
      <main className="web-017-main">
        <WEB017IntroSection activeStep={activeStep} />
        <WEB017RecoveryCard onRequestAccepted={() => setActiveStep(2)} />
      </main>
      <WEB017Footer />
    </div>
  );
}
