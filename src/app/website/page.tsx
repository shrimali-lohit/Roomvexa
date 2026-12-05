import type { Metadata } from "next";
import { WEB001LandingPage } from "@/components/web/WEB001LandingPage";

export const metadata: Metadata = {
  title: "Roomvexa — WEB-001 Home",
  description:
    "Manage every property from one powerful platform. Built for residential, PG & hostel, student living, vacation stays, and commercial properties.",
};

export default function WebsiteLandingPage() {
  return <WEB001LandingPage />;
}
