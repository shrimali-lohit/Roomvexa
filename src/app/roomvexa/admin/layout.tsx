"use client";

import React from "react";
import {
  SuperAdminMockProvider,
  useSuperAdmin,
} from "@/components/roomvexa/admin-mock-context";
import { RvToastPreview } from "@/components/roomvexa/ui";

function AdminToastBar() {
  const { adminToast, clearAdminToast } = useSuperAdmin();
  return (
    <RvToastPreview
      visible={Boolean(adminToast)}
      message={adminToast ?? ""}
      onDismiss={clearAdminToast}
    />
  );
}

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SuperAdminMockProvider>
      {children}
      <AdminToastBar />
    </SuperAdminMockProvider>
  );
}
