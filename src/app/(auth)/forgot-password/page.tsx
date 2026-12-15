import type { Metadata } from "next";
import AuthForgotPasswordForm from "@/app/components/auth/auth-forgot-password-form";

export const metadata: Metadata = {
  title: "Lupa Kata Sandi | Haliyora English Course",
  description: "Atur ulang kata sandi akun Haliyora English Course.",
};

export default function ForgotPasswordPage() {
  return <AuthForgotPasswordForm />;
}
