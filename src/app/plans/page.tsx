import type { Metadata } from "next";
import { WEB010PlansPage } from "@/components/web/WEB010PlansPage";

export const metadata: Metadata = {
  title: "Roomvexa | Pricing & Plans",
  description:
    "Explore Roomvexa plans, optional add-on capabilities, comparison framework and pricing FAQs tailored to your property portfolio.",
};

export default function PlansPage() {
  return <WEB010PlansPage />;
}
