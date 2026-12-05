import type { Metadata } from "next";
import { WEB019WorkspaceSetupPage } from "@/components/web/WEB019WorkspaceSetupPage";

export const metadata: Metadata = {
  title: "Roomvexa | Workspace Setup",
  description:
    "Explore the three-step Roomvexa workspace setup and property profile experience.",
};

export default function WorkspaceSetupPage() {
  return <WEB019WorkspaceSetupPage />;
}
