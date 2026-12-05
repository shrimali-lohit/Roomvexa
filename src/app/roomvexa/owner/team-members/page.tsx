import type { Metadata } from "next";
import { WEB022TeamMembersPage } from "@/components/web/WEB022TeamMembersPage";

export const metadata: Metadata = {
  title: "Roomvexa | Team Members & User Management",
  description:
    "Manage organization team members, roles, membership statuses, and invitations in Roomvexa.",
};

export default function RoomvexaOwnerTeamMembersPage() {
  return <WEB022TeamMembersPage />;
}
