import type { Metadata } from "next";
import { WEB011IntegrationsPage } from "@/components/web/WEB011IntegrationsPage";

export const metadata: Metadata = {
  title: "Roomvexa | Add-ons & Integrations",
  description:
    "Explore optional Roomvexa capabilities, integration categories, discovery workflow and technical scope considerations.",
};

export default function IntegrationsPage() {
  return <WEB011IntegrationsPage />;
}
