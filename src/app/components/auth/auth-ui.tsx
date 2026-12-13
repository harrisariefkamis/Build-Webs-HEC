"use client";

import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/app/components/site-header";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Github,
  LoaderCircle,
  LockKeyhole,
  Mail,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Provider, SupabaseClient } from "@supabase/supabase-js";
import styles from "./auth-webs-hec-authentication.module.css";

export type AuthFeedback = {
  kind: "error" | "success";
  message: string;
};

type AuthPageProps = {
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
};

export function AuthPage({
  title,
  description,
  footer,
  children,
}: AuthPageProps) {
  return (
    <>
      <SiteHeader />
      <main className={styles.page}>
        <Link className={styles.backLink} href="/">
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke Proyek Utama
        </Link>
        <section className={styles.card} aria-labelledby="auth-heading">
          <div className={styles.brand}>
            <Image
              src="/icon/logo-3-nav-webs.png"
              alt="Haliyora English Course"
              width={300}
              height={300}
              className={styles.logo}
              priority
            />
          </div>
          <h1 className={styles.heading} id="auth-heading">
            {title}
          </h1>
          <p className={styles.intro}>{description}</p>
          {children}
          <p className={styles.footer}>{footer}</p>
        </section>
      </main>
    </>
  );
}

type EmailFieldProps = {
  value: string;
  onChange: (value: string) => void;
  autoComplete: "email" | "username";
};

export function EmailField({
  value,
  onChange,
  autoComplete,
}: EmailFieldProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor="auth-email">
        Alamat email <span className={styles.requiredMark} aria-hidden="true">*</span>
      </label>
      <div className={styles.inputWrap}>
        <Mail className={styles.inputIcon} aria-hidden="true" />
        <input
          autoCapitalize="none"
          autoComplete={autoComplete}
          autoCorrect="off"
          className={styles.input}
          id="auth-email"
          name="email"
          onChange={(event) => onChange(event.target.value)}
          placeholder="nama@email.com"
          required
          spellCheck={false}
          type="email"
          value={value}
        />
      </div>
    </div>
  );
}

type PasswordFieldProps = {
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
};

export function PasswordField({
  value,
  onChange,
  autoComplete,
  minLength,
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor="auth-password">
        Kata sandi <span className={styles.requiredMark} aria-hidden="true">*</span>
      </label>
      <div className={styles.inputWrap}>
        <LockKeyhole className={styles.inputIcon} aria-hidden="true" />
        <input
          autoComplete={autoComplete}
          className={`${styles.input} ${styles.passwordInput}`}
          id="auth-password"
          minLength={minLength}
          name="password"
          onChange={(event) => onChange(event.target.value)}
          placeholder="Masukkan kata sandi"
          required
          type={isVisible ? "text" : "password"}
          value={value}
        />
        <button
          aria-label={isVisible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          aria-pressed={isVisible}
          className={styles.passwordToggle}
          onClick={() => setIsVisible((visible) => !visible)}
          type="button"
        >
          {isVisible ? (
            <EyeOff size={18} aria-hidden="true" />
          ) : (
            <Eye size={18} aria-hidden="true" />
          )}
        </button>
      </div>
      {minLength ? (
        <p className={styles.passwordHint}>
          Gunakan minimal {minLength} karakter. Anda dapat memakai pengelola kata
          sandi.
        </p>
      ) : null}
    </div>
  );
}

export function AuthFeedbackMessage({ feedback }: { feedback: AuthFeedback }) {
  return (
    <p
      className={`${styles.feedback} ${
        feedback.kind === "error" ? styles.feedbackError : styles.feedbackSuccess
      }`}
      role={feedback.kind === "error" ? "alert" : "status"}
    >
      {feedback.message}
    </p>
  );
}

type SubmitButtonProps = {
  busy: boolean;
  disabled?: boolean;
  children: ReactNode;
};

export function AuthSubmitButton({
  busy,
  disabled = false,
  children,
}: SubmitButtonProps) {
  return (
    <button
      className={styles.submitButton}
      disabled={busy || disabled}
      type="submit"
    >
      {busy ? (
        <LoaderCircle
          className={styles.spinner}
          size={18}
          aria-hidden="true"
        />
      ) : null}
      {children}
      {!busy ? <ArrowRight size={17} aria-hidden="true" /> : null}
    </button>
  );
}

const socialProviders: {
  id: Extract<Provider, "google" | "facebook" | "github">;
  label: string;
}[] = [
  { id: "google", label: "Google" },
  { id: "facebook", label: "Facebook" },
  { id: "github", label: "GitHub" },
];

export function SocialAuthButtons({
  supabase,
  disabled = false,
  onError,
}: {
  supabase: SupabaseClient | null;
  disabled?: boolean;
  onError: (message: string) => void;
}) {
  const [activeProvider, setActiveProvider] = useState<Provider | null>(null);

  const signInWithProvider = async (provider: Provider) => {
    if (!supabase) return;
    setActiveProvider(provider);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/login` },
      });

      if (error) throw error;
    } catch (error) {
      onError(
        getSafeAuthErrorMessage(
          error,
          `Tidak dapat terhubung dengan ${providerLabel(provider)}. Silakan coba lagi.`,
        ),
      );
      setActiveProvider(null);
    }
  };

  const isBusy = disabled || activeProvider !== null;

  return (
    <>
      <div className={styles.divider} aria-hidden="true">
        <span>atau lanjutkan dengan</span>
      </div>
      <div className={styles.socialButtons}>
        {socialProviders.map(({ id, label }) => (
          <button
            className={styles.socialButton}
            disabled={isBusy || !supabase}
            key={id}
            onClick={() => void signInWithProvider(id)}
            type="button"
          >
            {id === "google" ? (
              <GoogleIcon />
            ) : id === "facebook" ? (
              <FacebookIcon />
            ) : (
              <Github className={styles.socialIcon} aria-hidden="true" />
            )}
            {activeProvider === id ? "Menghubungkan..." : label}
          </button>
        ))}
      </div>
    </>
  );
}

export function getSafeAuthErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const message = error instanceof Error ? error.message.toLowerCase() : "";

  if (/invalid login credentials|email not confirmed/.test(message)) {
    return "Email atau kata sandi tidak sesuai. Periksa kembali atau atur ulang kata sandi.";
  }
  if (/password.*(weak|short|least 8)|at least 8 characters/.test(message)) {
    return "Kata sandi harus terdiri dari minimal 8 karakter.";
  }
  if (/already registered|user already exists/.test(message)) {
    return "Permintaan tidak dapat diproses. Silakan masuk atau gunakan fitur lupa kata sandi.";
  }
  if (/rate limit|too many requests/.test(message)) {
    return "Terlalu banyak percobaan. Silakan tunggu sebentar lalu coba lagi.";
  }
  if (/network|fetch/.test(message)) {
    return "Koneksi sedang bermasalah. Periksa internet Anda lalu coba lagi.";
  }

  return fallback;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function providerLabel(provider: Provider) {
  return socialProviders.find(({ id }) => id === provider)?.label ?? "akun sosial";
}

function FacebookIcon() {
  return (
    <svg
      className={styles.socialIcon}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#1877F2"
        d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.102 4.388 23.093 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.976h-1.514c-1.49 0-1.955.93-1.955 1.886v2.263h3.328l-.532 3.49h-2.796V24C19.612 23.093 24 18.102 24 12.073"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg
      className={styles.socialIcon}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09a6.96 6.96 0 0 1 0-4.18V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
      />
    </svg>
  );
}
