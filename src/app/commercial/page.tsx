import type { Metadata } from "next";
import { WEB008CommercialPage } from "@/components/web/WEB008CommercialPage";

export const metadata: Metadata = {
  title: "Roomvexa | Commercial Property Management",
  description:
    "Bring buildings, units, tenants, leases, rent tracking, maintenance and portfolio reporting into one organised workspace.",
};

export default function CommercialPage() {
  return <WEB008CommercialPage />;
}
