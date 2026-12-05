import type { Metadata } from "next";
import { WEB013ContactPage } from "@/components/web/WEB013ContactPage";

export const metadata: Metadata = {
  title: "Roomvexa | Contact & Book a Demo",
  description:
    "Reach out to discuss your property workflows, portfolio requirements and a guided Roomvexa demo.",
};

export default function ContactPage() {
  return <WEB013ContactPage />;
}
