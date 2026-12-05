"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useOrgContext } from "@/context/org-context";
import { clearDemoAuthSession } from "@/lib/demo-auth";

interface WEB021AccountTabProps {
  emailConfirmed: boolean;
}

/**
 * Section E: Account status, real OrgContext membership, real Supabase signOut, and support-only deletion disclosure.
 */
export function WEB021AccountTab({ emailConfirmed }: WEB021AccountTabProps) {
  const router = useRouter();
  const { organization, role, loading: orgLoading, clearOrgContext } =
    useOrgContext();

  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSignOutError(null);
    setSigningOut(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) {
        setSignOutError(
          "Unable to complete sign out right now. Please try again."
        );
        return;
      }

      clearOrgContext();
      clearDemoAuthSession();
      router.replace("/login");
      router.refresh();
    } catch {
      setSignOutError(
        "Unable to reach the authentication service to sign out. Please try again."
      );
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div
      id="web-021-panel-account"
      role="tabpanel"
      aria-labelledby="tab-account"
    >
      <div className="web-021-sectionhead">
        <h2>Account management</h2>
        <p>Review your verified account status, workspace membership, and session controls.</p>
      </div>

      <div className="web-021-rowitem">
        <div>
          <b>Account status</b>
          <p>Verified against your active Supabase authentication session.</p>
        </div>
        <span
          className={`web-021-pill${emailConfirmed ? " web-021-pill-success" : " web-021-pill-warn"}`}
          id="web-021-account-status"
        >
          {emailConfirmed ? "Active · Verified" : "Active · Unconfirmed email"}
        </span>
      </div>

      <div className="web-021-rowitem">
        <div>
          <b>Workspace association</b>
          <p id="web-021-workspace-name">
            {orgLoading
              ? "Loading workspace membership..."
              : organization
                ? organization.name
                : "No active organization membership"}
          </p>
        </div>
        <span className="web-021-pill" id="web-021-workspace-role">
          {orgLoading ? "Loading" : role ? role : "No org role"}
        </span>
      </div>

      <div className="web-021-rowitem">
        <div>
          <b>Sign out</b>
          <p>End your current authenticated session on this device.</p>
        </div>
        <button
          type="button"
          className="web-021-smallbtn"
          id="web-021-signout-btn"
          onClick={handleSignOut}
          disabled={signingOut}
        >
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>

      {signOutError ? (
        <div
          className="web-021-notice web-021-notice-error"
          id="web-021-account-error"
          role="alert"
        >
          {signOutError}
        </div>
      ) : null}

      <div className="web-021-danger">
        <b>Danger zone</b>
        <p>
          Account deletion requires identity verification, ownership checks and
          a verified support workflow.
        </p>
        <Link
          href="/contact"
          className="web-021-danger-btn"
          id="web-021-delete-support-link"
        >
          Request account deletion via support →
        </Link>
      </div>
    </div>
  );
}
