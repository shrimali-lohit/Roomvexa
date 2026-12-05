import type { Metadata } from "next";
import { WEB015CreateAccountPage } from "@/components/web/WEB015CreateAccountPage";

export const metadata: Metadata = {
  title: "Roomvexa | Create Account",
  description:
    "Explore the Roomvexa account creation experience and workspace setup flow.",
};

export default function CreateAccountPage() {
  return <WEB015CreateAccountPage />;
}
