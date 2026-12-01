import type { Metadata } from "next";
import AuthWebsHecAuthentication from "@/app/components/auth/auth-webs-hec-authentication";

export const metadata: Metadata = {
  title: "Sign in | Haliyora English Course",
  description: "Sign in or create your Haliyora English Course account.",
};

export default function LoginPage() {
  return <AuthWebsHecAuthentication />;
}
