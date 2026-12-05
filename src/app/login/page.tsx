import type { Metadata } from "next";
import AuthWebsHecAuthentication from "@/app/components/auth/auth-webs-hec-authentication";

export const metadata: Metadata = {
  title: "Masuk | Haliyora English Course",
  description: "Masuk ke akun Haliyora English Course.",
};

export default function LoginPage() {
  return <AuthWebsHecAuthentication />;
}
