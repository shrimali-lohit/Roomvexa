import type { Metadata } from "next";
import { WEB006StudentAccommodationPage } from "@/components/web/WEB006StudentAccommodationPage";

export const metadata: Metadata = {
  title: "Roomvexa | Student Accommodation",
  description:
    "Coordinate applications, room allocation, resident records, accommodation fees and day-to-day services from one connected workspace.",
};

export default function StudentAccommodationPage() {
  return <WEB006StudentAccommodationPage />;
}
