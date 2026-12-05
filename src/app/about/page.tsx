import type { Metadata } from "next";
import { WEB002AboutPage } from "@/components/web/WEB002AboutPage";

export const metadata: Metadata = {
  title: "Roomvexa | About",
  description:
    "Roomvexa is building a connected platform to help property teams bring everyday operations, people and information together — with greater clarity and control.",
};

export default function AboutPage() {
  return <WEB002AboutPage />;
}
