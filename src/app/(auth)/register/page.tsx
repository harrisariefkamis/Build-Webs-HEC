import type { Metadata } from "next";
import AuthRegisterForm from "@/app/components/auth/auth-register-form";

export const metadata: Metadata = {
  title: "Daftar | Haliyora English Course",
  description: "Buat akun Haliyora English Course.",
};

export default function RegisterPage() {
  return <AuthRegisterForm />;
}
