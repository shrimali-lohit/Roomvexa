import React from "react";
import "./web-016.css";
import { WEB016Header } from "./WEB016Header";
import { WEB016IntroSection } from "./WEB016IntroSection";
import { WEB016SignInCard } from "./WEB016SignInCard";
import { WEB016Footer } from "./WEB016Footer";

/**
 * Isolated root composition for WEB-016 Sign In (/sign-in).
 */
export function WEB016SignInPage() {
  return (
    <div className="web-016-root">
      <WEB016Header />
      <main className="web-016-main">
        <WEB016IntroSection />
        <WEB016SignInCard />
      </main>
      <WEB016Footer />
    </div>
  );
}
