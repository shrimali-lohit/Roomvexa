import type { Metadata } from "next";
import { WEB012ResourcesPage } from "@/components/web/WEB012ResourcesPage";

export const metadata: Metadata = {
  title: "Roomvexa | Resources & Insights",
  description:
    "Practical guides, product insights and sample editorial topics for property owners and operators.",
};

export default function ResourcesPage() {
  return <WEB012ResourcesPage />;
}
