"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useRoomvexa } from "@/components/roomvexa/mock-context";
import { OwnerPortalShell } from "@/components/roomvexa/owner-shell";
import { ResidentPortalShell } from "@/components/roomvexa/resident-shell";
import { SuperAdminShell } from "@/components/roomvexa/admin-shell";

export const useRoomvexaPreview = useRoomvexa;

export function RoomvexaGlobalShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname.startsWith("/roomvexa/resident")) {
    return <ResidentPortalShell>{children}</ResidentPortalShell>;
  }

  if (pathname.startsWith("/roomvexa/admin")) {
    return <SuperAdminShell>{children}</SuperAdminShell>;
  }

  return <OwnerPortalShell>{children}</OwnerPortalShell>;
}
