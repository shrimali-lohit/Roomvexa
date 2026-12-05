import React, { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LegalProvider } from "@/context/legal-context";
import { OrgProvider } from "@/context/org-context";
import { PGStoreProvider } from "@/context/pg-store";
import { AppShell } from "@/components/layout/app-shell";
import { ToastContainer } from "@/components/ui/toast";
import { UpgradeModal } from "@/components/ui/upgrade-modal";

export const metadata: Metadata = {
  title: "Roomvexa — Shared Living Management",
  description:
    "Mobile-first PG & Shared Living Management SaaS platform for managing properties, rooms, residents, rent, expenses, staff and daily operations.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#1D4ED8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#F8FAFC] text-[#1E293B]">
        <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
          <PGStoreProvider>
            <OrgProvider>
              <LegalProvider>
                <AppShell>{children}</AppShell>
                <ToastContainer />
                <UpgradeModal />
              </LegalProvider>
            </OrgProvider>
          </PGStoreProvider>
        </Suspense>
      </body>
    </html>
  );
}
