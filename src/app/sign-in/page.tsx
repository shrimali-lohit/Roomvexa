import type { Metadata } from "next";
import { WEB016SignInPage } from "@/components/web/WEB016SignInPage";

export const metadata: Metadata = {
  title: "Roomvexa | Sign In",
  description:
    "Preview the Roomvexa sign-in interface with workspace overview and recovery link.",
};

export default function SignInPage() {
  return <WEB016SignInPage />;
}
