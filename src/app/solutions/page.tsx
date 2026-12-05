import type { Metadata } from "next";
import { WEB003SolutionsPage } from "@/components/web/WEB003SolutionsPage";

export const metadata: Metadata = {
  title: "Roomvexa | Solutions",
  description:
    "From long-term residential management to short stays and commercial portfolios, Roomvexa brings the workflows, people and information your property business relies on into one connected workspace.",
};

export default function SolutionsPage() {
  return <WEB003SolutionsPage />;
}
