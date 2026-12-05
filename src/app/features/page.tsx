import type { Metadata } from "next";
import { WEB009FeaturesPage } from "@/components/web/WEB009FeaturesPage";

export const metadata: Metadata = {
  title: "Roomvexa | Features Overview",
  description:
    "From property setup and occupancy to leases, payments, maintenance and reporting—Roomvexa brings essential property workflows into one connected workspace.",
};

export default function FeaturesPage() {
  return <WEB009FeaturesPage />;
}
