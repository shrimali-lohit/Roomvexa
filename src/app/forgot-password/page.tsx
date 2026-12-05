import type { Metadata } from "next";
import { WEB017ForgotPasswordPage } from "@/components/web/WEB017ForgotPasswordPage";

export const metadata: Metadata = {
  title: "Roomvexa | Reset Password",
  description:
    "Request a secure password reset link for your Roomvexa workspace account.",
};

export default function ForgotPasswordPage() {
  return <WEB017ForgotPasswordPage />;
}
