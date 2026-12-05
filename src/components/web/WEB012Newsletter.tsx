"use client";

import React, { useState } from "react";

/**
 * Visual newsletter signup demonstration (no email transmission or storage) for WEB-012.
 */
export function WEB012Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <section className="web-012-section" id="newsletter">
      <div className="web-012-wrap">
        <div className="web-012-newsletter">
          <div>
            <div className="web-012-eyebrow web-012-eyebrow-newsletter">
              Roomvexa newsletter
            </div>
            <h2>Useful property insights, without the noise.</h2>
            <p>
              Join the list for product news, guides and practical ideas.
              Newsletter signup is a visual prototype only.
            </p>
          </div>

          <div>
            <form
              className="web-012-signup"
              id="web-012-signup"
              onSubmit={handleSubmit}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your work email"
                required
                aria-label="Your work email"
              />
              <button type="submit">Join the list</button>
            </form>
            <div className="web-012-note" id="web-012-signup-note">
              {submitted
                ? "Thanks! This demo form is not connected to an email service."
                : "No email will be sent from this prototype."}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
