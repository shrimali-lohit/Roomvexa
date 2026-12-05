import type { Metadata } from "next";
import { WEB005PGHostelPage } from "@/components/web/WEB005PGHostelPage";

export const metadata: Metadata = {
  title: "Roomvexa | PG & Hostel Management",
  description:
    "Manage rooms, beds, resident onboarding, occupancy, rent collection and everyday hostel operations through one connected workspace.",
};

export default function PGHostelPage() {
  return <WEB005PGHostelPage />;
}
