import type { Metadata } from "next";
import { WEB004ResidentialPage } from "@/components/web/WEB004ResidentialPage";

export const metadata: Metadata = {
  title: "Roomvexa | Residential Property Management",
  description:
    "Manage properties, units, leases, tenants, payments and maintenance through a connected workspace built to simplify residential operations.",
};

export default function ResidentialPage() {
  return <WEB004ResidentialPage />;
}
