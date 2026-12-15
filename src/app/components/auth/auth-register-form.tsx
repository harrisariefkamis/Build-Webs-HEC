"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  MapPin,
  Phone,
  UserRound,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  AuthFeedbackMessage,
  AuthPage,
  AuthSubmitButton,
  EmailField,
  getSafeAuthErrorMessage,
  isValidEmail,
  PasswordField,
  SocialAuthButtons,
  type AuthFeedback,
} from "./auth-ui";
import styles from "./auth-webs-hec-authentication.module.css";

export default function AuthRegisterForm() {
  const router = useRouter();
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [confirmationError, setConfirmationError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null);
  const confirmationInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;
      try {
        const client = createSupabaseBrowserClient();
        setSupabase(client);

        void client.auth
          .getSession()
          .then(({ data, error }) => {
            if (!active) return;
            if (error) throw error;
            if (data.session) router.replace("/");
          })
          .catch((error: unknown) => {
            if (!active) return;
            setFeedback({
              kind: "error",
              message: getSafeAuthErrorMessage(
                error,
                "Kami tidak dapat memeriksa sesi Anda. Silakan muat ulang halaman.",
              ),
            });
          });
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

    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim();
    const normalizedFullName = fullName.trim();
    const normalizedPhone = phone.trim().replace(/[\s().-]/g, "");
    const normalizedCity = city.trim();

    if (!isValidEmail(normalizedEmail)) {
      setFeedback({
        kind: "error",
        message: "Masukkan alamat email yang valid.",
      });
      return;
    }

    if (!normalizedFullName || normalizedFullName.length > 120) {
      setFeedback({
        kind: "error",
        message: "Masukkan nama lengkap, maksimal 120 karakter.",
      });
      return;
    }

    if (password.length < 8) {
      setFeedback({
        kind: "error",
        message: "Kata sandi harus terdiri dari minimal 8 karakter.",
      });
      return;
    }

    if (password !== passwordConfirmation) {
      setConfirmationError(true);
      setFeedback(null);
      confirmationInputRef.current?.focus();
      return;
    }

    if (!/^\+?\d{8,15}$/.test(normalizedPhone)) {
      setFeedback({
        kind: "error",
        message:
          "Masukkan nomor WhatsApp aktif dengan 8–15 angka, boleh diawali tanda +.",
      });
      return;
    }

    if (!normalizedCity || normalizedCity.length > 100) {
      setFeedback({
        kind: "error",
        message: "Masukkan kota atau domisili, maksimal 100 karakter.",
      });
      return;
    }

    if (!acceptedTerms) {
      setFeedback({
        kind: "error",
        message: "Setujui syarat dan kebijakan privasi sebelum mendaftar.",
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
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            full_name: normalizedFullName,
            phone: normalizedPhone,
            city: normalizedCity,
            agree_terms: acceptedTerms,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });

      if (error) throw error;

      if (data.session) {
        router.replace("/");
        return;
      }

      setPassword("");
      setPasswordConfirmation("");
      router.replace(`/verify-email?email=${encodeURIComponent(normalizedEmail)}`);
      return;
    } catch (error) {
      setFeedback({
        kind: "error",
        message: getSafeAuthErrorMessage(
          error,
          "Pendaftaran belum berhasil. Periksa kembali data Anda lalu coba lagi.",
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const showOAuthError = (message: string) => {
    setFeedback({ kind: "error", message });
  };

  return (
    <AuthPage
      title="Buat akun HEC"
      description="Daftar untuk melanjutkan perjalanan belajar Bahasa Inggris Anda."
      footer={
        <>
          Sudah memiliki akun?{" "}
          <Link className={styles.modeLink} href="/login">
            Masuk
          </Link>
        </>
      }
    >
      <form
        aria-busy={isSubmitting}
        className={styles.form}
        onSubmit={handleSubmit}
      >
        <div className={styles.field}>
          <label className={styles.label} htmlFor="auth-full-name">
            Nama Lengkap{" "}
            <span className={styles.requiredMark} aria-hidden="true">
              *
            </span>
          </label>
          <div className={styles.inputWrap}>
            <UserRound className={styles.inputIcon} aria-hidden="true" />
            <input
              autoComplete="name"
              className={styles.input}
              id="auth-full-name"
              maxLength={120}
              name="full_name"
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Nama lengkap Anda"
              required
              type="text"
              value={fullName}
            />
          </div>
        </div>
        <EmailField
          autoComplete="email"
          onChange={setEmail}
          value={email}
        />
        <PasswordField
          autoComplete="new-password"
          minLength={8}
          onChange={(value) => {
            setPassword(value);
            setConfirmationError(false);
          }}
          value={password}
        />
        <div className={styles.field}>
          <label className={styles.label} htmlFor="auth-password-confirmation">
            Konfirmasi Kata Sandi{" "}
            <span className={styles.requiredMark} aria-hidden="true">
              *
            </span>
          </label>
          <div className={styles.inputWrap}>
            <input
              ref={confirmationInputRef}
              aria-describedby={
                confirmationError ? "auth-password-confirmation-error" : undefined
              }
              aria-invalid={confirmationError || undefined}
              autoComplete="new-password"
              className={`${styles.input} ${styles.passwordInput} ${
                confirmationError ? styles.inputInvalid : ""
              }`}
              id="auth-password-confirmation"
              name="password_confirmation"
              onChange={(event) => {
                setPasswordConfirmation(event.target.value);
                setConfirmationError(false);
              }}
              placeholder="Ulangi kata sandi"
              required
              type={isConfirmationVisible ? "text" : "password"}
              value={passwordConfirmation}
            />
            <button
              aria-label={
                isConfirmationVisible
                  ? "Sembunyikan konfirmasi kata sandi"
                  : "Tampilkan konfirmasi kata sandi"
              }
              aria-pressed={isConfirmationVisible}
              className={styles.passwordToggle}
              onClick={() =>
                setIsConfirmationVisible((visible) => !visible)
              }
              type="button"
            >
              {isConfirmationVisible ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          </div>
          {confirmationError ? (
            <p
              className={styles.confirmationError}
              id="auth-password-confirmation-error"
            >
              Kata sandi dan konfirmasi belum sama.
            </p>
          ) : null}
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="auth-phone">
            No. WhatsApp Aktif{" "}
            <span className={styles.requiredMark} aria-hidden="true">
              *
            </span>
          </label>
          <div className={styles.inputWrap}>
            <Phone className={styles.inputIcon} aria-hidden="true" />
            <input
              autoComplete="tel"
              className={styles.input}
              id="auth-phone"
              maxLength={24}
              name="phone"
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Contoh: +6281234567890"
              required
              type="tel"
              value={phone}
            />
          </div>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="auth-city">
            Kota/Domisili{" "}
            <span className={styles.requiredMark} aria-hidden="true">
              *
            </span>
          </label>
          <div className={styles.inputWrap}>
            <MapPin className={styles.inputIcon} aria-hidden="true" />
            <input
              autoComplete="address-level2"
              className={styles.input}
              id="auth-city"
              maxLength={100}
              name="city"
              onChange={(event) => setCity(event.target.value)}
              placeholder="Kota atau domisili Anda"
              required
              type="text"
              value={city}
            />
          </div>
        </div>
        <div className={styles.consentField}>
          <input
            checked={acceptedTerms}
            className={styles.consentCheckbox}
            id="auth-agree-terms"
            name="agree_terms"
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            required
            type="checkbox"
          />
          <div className={styles.consentCopy}>
            <label className={styles.consentLabel} htmlFor="auth-agree-terms">
              Saya menyetujui dokumen berikut.
              <span className={styles.requiredMark} aria-hidden="true">
                {" "}
                *
              </span>
            </label>
            <div className={styles.consentDocuments}>
              <Link className={styles.modeLink} href="/syarat-dan-ketentuan">
                Syarat &amp; Ketentuan
              </Link>
              <span aria-hidden="true">·</span>
              <Link className={styles.modeLink} href="/kebijakan-privasi">
                Kebijakan Privasi
              </Link>
            </div>
          </div>
        </div>
        {feedback ? <AuthFeedbackMessage feedback={feedback} /> : null}
        <AuthSubmitButton
          busy={isSubmitting}
          disabled={!supabase}
        >
          Daftar
        </AuthSubmitButton>
      </form>

      <SocialAuthButtons
        disabled={isSubmitting || !acceptedTerms}
        onError={showOAuthError}
        supabase={supabase}
      />
    </AuthPage>
  );
}
