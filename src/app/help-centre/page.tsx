import type { Metadata } from "next";
import { WEB014HelpCentrePage } from "@/components/web/WEB014HelpCentrePage";

export const metadata: Metadata = {
  title: "Roomvexa | FAQ & Help Centre",
  description:
    "Find answers to common questions about Roomvexa, property workflows, plans and getting started.",
};

export default function HelpCentrePage() {
  return <WEB014HelpCentrePage />;
}
