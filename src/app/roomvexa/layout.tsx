import React from "react";
import { RoomvexaGlobalShell } from "@/components/roomvexa/global-shell";
import { RoomvexaMockProvider } from "@/components/roomvexa/mock-context";

export default function RoomvexaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoomvexaMockProvider>
      <RoomvexaGlobalShell>{children}</RoomvexaGlobalShell>
    </RoomvexaMockProvider>
  );
}
