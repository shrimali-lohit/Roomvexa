import type { Metadata } from "next";
import { WEB018VerifyEmailPage } from "@/components/web/WEB018VerifyEmailPage";

export const metadata: Metadata = {
  title: "Roomvexa | Verify Your Email",
  description:
    "Confirm your registered email address to verify and open your Roomvexa workspace.",
};

export default function VerifyEmailPage() {
  return <WEB018VerifyEmailPage />;
}
