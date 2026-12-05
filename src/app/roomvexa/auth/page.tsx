"use client";

import React, { useState } from "react";
import { CheckCircle2, Eye, EyeOff, Lock, Mail, Phone, ShieldCheck } from "lucide-react";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import {
  RvAlert,
  RvBadge,
  RvButton,
  RvCard,
  RvInput,
  RvTabs,
} from "@/components/roomvexa/ui";

type AuthScreen = "login" | "signup" | "otp" | "forgot" | "reset";

export default function RoomvexaAuthPage() {
  const { market, showToast } = useRoomvexa();
  const [screen, setScreen] = useState<AuthScreen>("login");
  const [loginMode, setLoginMode] = useState<"email" | "phone">("email");
  const [identifier, setIdentifier] = useState("owner@roomvexa.demo");
  const [password, setPassword] = useState("DemoPass@123");
  const [showPass, setShowPass] = useState(false);
  const [fullName, setFullName] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [otpDigits, setOtpDigits] = useState(["4", "8", "2", "1", "9", "0"]);
  const [countdown, setCountdown] = useState(24);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const handleMockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (screen === "signup" && !acceptedTerms) {
      setStatusMsg({
        tone: "error",
        text: "Please accept the Terms of Service and Privacy Policy.",
      });
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStatusMsg({
        tone: "success",
        text: `Mock ${screen.toUpperCase()} completed — no live auth session modified.`,
      });
      showToast(`Mock ${screen} preview succeeded`);
    }, 450);
  };

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Authentication UI Showcase
          </h1>
          <p className="text-xs text-slate-500">
            Mock-only responsive screens — existing `/login` &amp; Supabase Auth remain untouched
          </p>
        </div>
        <RvBadge tone="blue">MOCK AUTH ONLY</RvBadge>
      </div>

      <RvTabs
        tabs={[
          { id: "login", label: "Login" },
          { id: "signup", label: "Create Account" },
          { id: "otp", label: "Phone OTP" },
          { id: "forgot", label: "Forgot Password" },
          { id: "reset", label: "Reset Password" },
        ]}
        active={screen}
        onChange={(s) => {
          setScreen(s);
          setStatusMsg(null);
        }}
      />

      <RvCard className="p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1D4ED8] text-white font-bold text-sm">
            RV
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {screen === "login" && "Sign in to Roomvexa"}
              {screen === "signup" && "Create your Roomvexa workspace"}
              {screen === "otp" && "Verify your phone number"}
              {screen === "forgot" && "Forgot your password?"}
              {screen === "reset" && "Set a new password"}
            </h2>
            <p className="text-xs text-slate-500">
              Market context: {market.countryName} ({market.callingCode})
            </p>
          </div>
        </div>

        {statusMsg && (
          <RvAlert
            tone={statusMsg.tone}
            title={statusMsg.tone === "success" ? "Success" : "Validation Error"}
            description={statusMsg.text}
          />
        )}

        <form className="space-y-4" onSubmit={handleMockSubmit}>
          {screen === "login" && (
            <>
              <div className="flex gap-2">
                <RvButton
                  type="button"
                  size="sm"
                  variant={loginMode === "email" ? "primary" : "outline"}
                  onClick={() => setLoginMode("email")}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </RvButton>
                <RvButton
                  type="button"
                  size="sm"
                  variant={loginMode === "phone" ? "primary" : "outline"}
                  onClick={() => setLoginMode("phone")}
                >
                  <Phone className="h-3.5 w-3.5" />
                  Phone
                </RvButton>
              </div>
              <RvInput
                type={loginMode === "email" ? "email" : "tel"}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  loginMode === "email"
                    ? "name@company.com"
                    : `${market.callingCode} 98765 43210`
                }
                required
              />
              <div className="relative">
                <RvInput
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </>
          )}

          {screen === "signup" && (
            <>
              <RvInput
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <RvInput type="email" placeholder="Work Email" required />
              <RvInput type="password" placeholder="Create Password (min 8 chars)" required />
              <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300"
                />
                <span>
                  I agree to the Roomvexa Terms of Service and Privacy Policy.
                </span>
              </label>
            </>
          )}

          {screen === "otp" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600">
                Enter the 6-digit verification code sent to {market.callingCode} •••• 3210
              </p>
              <div className="grid grid-cols-6 gap-2 max-w-xs">
                {otpDigits.map((d, idx) => (
                  <RvInput
                    key={idx}
                    maxLength={1}
                    value={d}
                    onChange={(e) => {
                      const next = [...otpDigits];
                      next[idx] = e.target.value;
                      setOtpDigits(next);
                    }}
                    className="text-center font-bold"
                    aria-label={`OTP digit ${idx + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCountdown(30)}
                className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
              >
                Resend OTP ({countdown}s mock countdown)
              </button>
            </div>
          )}

          {screen === "forgot" && (
            <RvInput type="email" placeholder="Enter your account email" required />
          )}

          {screen === "reset" && (
            <>
              <RvInput type="password" placeholder="New password" required />
              <RvInput type="password" placeholder="Confirm new password" required />
            </>
          )}

          <RvButton type="submit" className="w-full" disabled={loading}>
            <Lock className="h-4 w-4" />
            {loading ? "Processing..." : `Continue (${screen})`}
          </RvButton>

          {(screen === "login" || screen === "signup") && (
            <RvButton
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => showToast("Google Sign-In UI preview")}
            >
              <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
              Continue with Google (UI Preview)
            </RvButton>
          )}
        </form>

        <div className="flex items-center gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          Authentication preview only — Supabase Auth remains unchanged.
        </div>
      </RvCard>
    </div>
  );
}
