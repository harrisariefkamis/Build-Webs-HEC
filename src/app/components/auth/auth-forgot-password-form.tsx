"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  AuthFeedbackMessage,
  AuthPage,
  AuthSubmitButton,
  EmailField,
  getSafeAuthErrorMessage,
  isValidEmail,
  type AuthFeedback,
} from "./auth-ui";
import styles from "./auth-webs-hec-authentication.module.css";

export default function AuthForgotPasswordForm() {
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        setSupabase(createSupabaseBrowserClient());
      } catch (error) {
        setFeedback({
          kind: "error",
          message: getSafeAuthErrorMessage(
            error,
            "Layanan autentikasi belum tersedia. Silakan coba lagi nanti.",
          ),
        });
      }
    });
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim();

    if (!isValidEmail(normalizedEmail)) {
      setFeedback({
        kind: "error",
        message: "Masukkan alamat email yang valid.",
      });
      return;
    }

    if (!supabase) {
      setFeedback({
        kind: "error",
        message: "Layanan autentikasi belum tersedia. Silakan coba lagi nanti.",
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        normalizedEmail,
        { redirectTo: `${window.location.origin}/login` },
      );

      if (error) throw error;

      setFeedback({
        kind: "success",
        message:
          "Jika email terdaftar, tautan reset kata sandi telah dikirimkan. Silakan periksa kotak masuk atau folder spam.",
      });
    } catch (error) {
      setFeedback({
        kind: "error",
        message: getSafeAuthErrorMessage(
          error,
          "Permintaan reset belum dapat diproses. Silakan coba lagi nanti.",
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthPage
      title="Lupa kata sandi?"
      description="Masukkan email akun Anda untuk menerima tautan reset. Jika Anda masuk dengan Google, Facebook, atau GitHub, atur kata sandi melalui layanan tersebut."
      footer={
        <>
          Ingat kata sandi Anda?{" "}
          <Link className={styles.modeLink} href="/login">
            Kembali ke halaman masuk
          </Link>
        </>
      }
    >
      <form
        aria-busy={isSubmitting}
        className={styles.form}
        onSubmit={handleSubmit}
      >
        <EmailField
          autoComplete="email"
          onChange={setEmail}
          value={email}
        />
        {feedback ? <AuthFeedbackMessage feedback={feedback} /> : null}
        <AuthSubmitButton
          busy={isSubmitting}
          disabled={!supabase}
        >
          Kirim tautan reset
        </AuthSubmitButton>
      </form>
    </AuthPage>
  );
}
