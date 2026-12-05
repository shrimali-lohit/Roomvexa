"use client";

import React, { useState } from "react";
import "./web-019.css";
import { WEB019Header } from "./WEB019Header";
import { WEB019ProgressBar } from "./WEB019ProgressBar";
import {
  WEB019StepBusiness,
  type WorkspaceSetupData,
} from "./WEB019StepBusiness";
import { WEB019StepProperty } from "./WEB019StepProperty";
import { WEB019StepReview } from "./WEB019StepReview";

const STEP_HEADERS: Record<0 | 1 | 2, { title: string; desc: string }> = {
  0: {
    title: "Tell us about your business",
    desc: "Add the basic information for your Roomvexa workspace.",
  },
  1: {
    title: "Build your property profile",
    desc: "Choose your property type and share a little about your portfolio.",
  },
  2: {
    title: "Review your workspace details",
    desc: "Check the information before completing this demo setup.",
  },
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_DATA: WorkspaceSetupData = {
  businessName: "",
  ownerName: "",
  businessEmail: "",
  contactNumber: "",
  country: "",
  timezone: "",
  propertyType: "",
  propertyCount: "",
  unitsRange: "",
  primaryGoal: "",
};

/**
 * Isolated 3-step workspace onboarding prototype for WEB-019 (/workspace-setup).
 */
export function WEB019WorkspaceSetupPage() {
  const [currentStep, setCurrentStep] = useState<0 | 1 | 2>(0);
  const [data, setData] = useState<WorkspaceSetupData>(INITIAL_DATA);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const handleFieldChange = <K extends keyof WorkspaceSetupData>(
    key: K,
    value: WorkspaceSetupData[K]
  ) => {
    setData((prev) => ({ ...prev, [key]: value }));
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const validateCurrentStep = (): boolean => {
    if (currentStep === 0) {
      if (!data.businessName.trim()) {
        setErrorMessage("Please enter your business / workspace name.");
        document.getElementById("web-019-business")?.focus();
        return false;
      }
      if (!data.ownerName.trim()) {
        setErrorMessage("Please enter your name.");
        document.getElementById("web-019-owner")?.focus();
        return false;
      }
      if (!data.businessEmail.trim() || !EMAIL_REGEX.test(data.businessEmail.trim())) {
        setErrorMessage("Please enter a valid business email address.");
        document.getElementById("web-019-email")?.focus();
        return false;
      }
      if (!data.country) {
        setErrorMessage("Please select your country.");
        document.getElementById("web-019-country")?.focus();
        return false;
      }
      if (!data.timezone) {
        setErrorMessage("Please select your time zone.");
        document.getElementById("web-019-timezone")?.focus();
        return false;
      }
      return true;
    }

    if (currentStep === 1) {
      if (!data.propertyType) {
        setErrorMessage("Please select a property type to continue.");
        return false;
      }
      if (!data.propertyCount) {
        setErrorMessage("Please select the number of properties.");
        document.getElementById("web-019-properties")?.focus();
        return false;
      }
      return true;
    }

    return true;
  };

  const handleBack = () => {
    if (currentStep === 0) return;
    setErrorMessage(null);
    setCurrentStep((prev) => (prev === 2 ? 1 : 0));
  };

  const handleNext = () => {
    setErrorMessage(null);
    if (!validateCurrentStep()) return;

    if (currentStep < 2) {
      setCurrentStep((prev) => (prev === 0 ? 1 : 2));
      return;
    }

    if (completed) return;
    setCompleted(true);
  };

  const handleSkip = () => {
    setErrorMessage(
      "You can skip this step in the live product if the onboarding policy allows it. This prototype does not navigate to a workspace."
    );
  };

  const activeHeader = STEP_HEADERS[currentStep];

  return (
    <div className="web-019-root">
      <WEB019Header currentStep={currentStep + 1} />

      <main className="web-019-shell">
        <div className="web-019-welcome">
          <div className="web-019-eyebrow">Let&apos;s set up your account</div>
          <h1>Make Roomvexa yours.</h1>
          <p>
            A few details will help us tailor your workspace to the way you
            manage properties.
          </p>
        </div>

        <WEB019ProgressBar
          currentStepIndex={currentStep}
          completed={completed}
        />

        <section className="web-019-panel">
          <div className="web-019-stephead">
            <h2 id="web-019-step-title">{activeHeader.title}</h2>
            <p id="web-019-step-desc">{activeHeader.desc}</p>
          </div>

          <form
            id="web-019-setup-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleNext();
            }}
            noValidate
          >
            {currentStep === 0 ? (
              <WEB019StepBusiness data={data} onChange={handleFieldChange} />
            ) : currentStep === 1 ? (
              <WEB019StepProperty data={data} onChange={handleFieldChange} />
            ) : (
              <WEB019StepReview data={data} completed={completed} />
            )}

            {errorMessage ? (
              <div
                className="web-019-msg web-019-error"
                id="web-019-error"
                role="alert"
              >
                {errorMessage}
              </div>
            ) : null}

            <div className="web-019-actions">
              <button
                type="button"
                className="web-019-btn"
                id="web-019-back"
                onClick={handleBack}
                disabled={currentStep === 0}
              >
                ← Back
              </button>

              <button
                type="button"
                className="web-019-btn web-019-btn-primary"
                id="web-019-next"
                onClick={handleNext}
                disabled={currentStep === 2 && completed}
              >
                {currentStep === 2
                  ? completed
                    ? "Setup checked ✓"
                    : "Complete setup ✓"
                  : "Continue →"}
              </button>
            </div>
          </form>

          <div className="web-019-skip">
            Want to do this later?{" "}
            <button type="button" id="web-019-skip" onClick={handleSkip}>
              Skip setup for now
            </button>
          </div>
        </section>
      </main>

      <footer className="web-019-footer">
        © 2026 Roomvexa. All rights reserved. · Workspace onboarding prototype
      </footer>
    </div>
  );
}
