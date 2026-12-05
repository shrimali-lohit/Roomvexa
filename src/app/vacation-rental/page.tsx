import type { Metadata } from "next";
import { WEB007VacationRentalPage } from "@/components/web/WEB007VacationRentalPage";

export const metadata: Metadata = {
  title: "Roomvexa | Vacation Rental Management",
  description:
    "Manage properties, reservations, availability, guest details, housekeeping and maintenance in one organised workspace.",
};

export default function VacationRentalPage() {
  return <WEB007VacationRentalPage />;
}
