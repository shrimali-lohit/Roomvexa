import React from "react";
import "./web-015.css";
import { WEB015Header } from "./WEB015Header";
import { WEB015StorySection } from "./WEB015StorySection";
import { WEB015SignupCard } from "./WEB015SignupCard";
import { WEB015Footer } from "./WEB015Footer";

/**
 * Isolated root composition for WEB-015 Create Account (/create-account).
 */
export function WEB015CreateAccountPage() {
  return (
    <div className="web-015-root">
      <WEB015Header />
      <main className="web-015-layout">
        <WEB015StorySection />
        <WEB015SignupCard />
      </main>
      <WEB015Footer />
    </div>
  );
}
