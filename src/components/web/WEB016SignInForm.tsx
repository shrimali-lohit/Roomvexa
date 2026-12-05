"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";

/**
 * Frontend demo sign-in validation form for WEB-016 (/sign-in).
 * Does not call Supabase Auth, create sessions, or store credentials.
 * Links directly to the real recovery route (/forgot-password).
 */
export function WEB016SignInForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [demoSuccess, setDemoSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setDemoSuccess(false);

    const form = formRef.current;
    if (!form) return;
    if (!form.reportValidity()) {
      return;
    }

    setDemoSuccess(true);
  };

  return (
    <>
      {errorMessage ? (
        <div className="web-016-alert web-016-error" id="web-016-error" role="alert">
          {errorMessage}
        </div>
      ) : null}

      {demoSuccess ? (
        <div
          className="web-016-alert web-016-success"
          id="web-016-success"
          role="status"
          aria-live="polite"
        >
          Demo validation successful. Authentication is not connected, so no
          session has been created.
        </div>
      ) : null}

      <form ref={formRef} id="web-016-login-form" onSubmit={handleSubmit}>
        <div className="web-016-field">
          <label htmlFor="web-016-email">Work email</label>
          <input
            id="web-016-email"
            name="email"
            type="email"
            required
            autoComplete="username"
            placeholder="you@company.com"
          />
        </div>

        <div className="web-016-field">
          <label htmlFor="web-016-password">Password</label>
          <div className="web-016-password">
            <input
              id="web-016-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
            />
            <button
              type="button"
              className="web-016-toggle"
              id="web-016-toggle"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="web-016-options">
          <label className="web-016-remember" htmlFor="web-016-remember">
            <input
              id="web-016-remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            Remember me
          </label>
          <Link href="/forgot-password" id="web-016-forgot">
            Forgot password?
          </Link>
        </div>

        <button className="web-016-submit" type="submit">
          Sign in →
        </button>
      </form>
    </>
  );
}
