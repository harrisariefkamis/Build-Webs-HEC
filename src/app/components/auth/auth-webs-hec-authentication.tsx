"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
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

const socialProviders = ["google", "sso"];
const REMEMBERED_EMAIL_KEY = "hec-auth-email";

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext) return "/";

  try {
    const target = new URL(rawNext, window.location.origin);

    if (target.origin !== window.location.origin) {
      return "/";
    }

    if (
      target.pathname === "/login" ||
      target.pathname === "/register" ||
      target.pathname === "/forgot-password"
    ) {
      return "/";
    }

    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return "/";
  }
}

function persistRememberedEmail(email: string, remember: boolean) {
  try {
    if (remember) {
      window.localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
    } else {
      window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    }
  } catch {
    // Browser storage can be unavailable in private or restricted contexts.
  }
}

function isSocialAuthSession(session: Session): boolean {
  const primaryProvider = session.user.app_metadata.provider;
  const linkedProviders = session.user.app_metadata.providers;

  return socialProviders.some(
    (provider) =>
      primaryProvider === provider ||
      (Array.isArray(linkedProviders) && linkedProviders.includes(provider)),
  );
}

async function requestLoginNotification(): Promise<boolean> {
  const response = await fetch("/api/auth/login-notification", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });

  return response.ok;
}

export default function AuthWebsHecAuthentication() {
  const router = useRouter();
  const isPasswordLoginInProgress = useRef(false);
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;

      try {
        const rememberedEmail =
          window.localStorage.getItem(REMEMBERED_EMAIL_KEY);
        if (rememberedEmail) {
          setEmail(rememberedEmail);
          setRememberMe(true);
        }
      } catch {
        // Browser storage can be unavailable in private or restricted contexts.
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const queryParams = new URLSearchParams(window.location.search);
    const hasRegistrationNotice = queryParams.get("registered") === "1";
    const isRecoveryCallback =
      hashParams.get("type") === "recovery" ||
      queryParams.get("type") === "recovery";
    const hasAuthorizationCode = queryParams.has("code");
    const isAuthCallback =
      isRecoveryCallback || hasAuthorizationCode;
    let receivedRecoveryEvent = false;
    let active = true;
    let unsubscribe: (() => void) | undefined;
    let callbackTimeout: number | undefined;

    const notifyOAuthLogin = async () => {
      try {
        await requestLoginNotification().catch(() => {});
        if (!active) return;

        router.replace(
          getSafeNextPath(new URLSearchParams(window.location.search).get("next")),
        );
      } catch {
        if (!active) return;
      }
    };

    queueMicrotask(() => {
      if (!active) return;
      setIsRecoveryMode(isRecoveryCallback);
      if (hasRegistrationNotice && !isAuthCallback) {
        setFeedback({
          kind: "success",
          message:
            "Jika pendaftaran dapat dilanjutkan, tautan konfirmasi telah dikirim. Silakan periksa kotak masuk atau folder spam.",
        });
      }

      try {
        const client = createSupabaseBrowserClient();
        setSupabase(client);

        const {
          data: { subscription },
        } = client.auth.onAuthStateChange((event, session) => {
          if (event === "PASSWORD_RECOVERY" && session) {
            receivedRecoveryEvent = true;
            setIsRecoveryMode(true);
            setHasRecoverySession(true);
            setFeedback(null);
          } else if (
            event === "SIGNED_IN" &&
            session &&
            !isAuthCallback &&
            !isPasswordLoginInProgress.current
          ) {
            router.replace(
          getSafeNextPath(new URLSearchParams(window.location.search).get("next")),
        );
          }
        });
        unsubscribe = () => subscription.unsubscribe();

        void client.auth
          .getSession()
          .then(({ data, error }) => {
            if (!active) return;
            if (error) throw error;

            if (isAuthCallback) {
              if (!data.session) {
                setFeedback({
                  kind: "error",
                  message: isRecoveryCallback
                    ? "Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan reset yang baru."
                    : "Proses masuk tidak dapat diselesaikan. Silakan coba masuk kembali.",
                });
              } else if (
                hasAuthorizationCode &&
                !isRecoveryCallback &&
                isSocialAuthSession(data.session)
              ) {
                void notifyOAuthLogin();
              } else {
                callbackTimeout = window.setTimeout(() => {
                  if (active && !receivedRecoveryEvent) {
                    setFeedback({
                      kind: "error",
                      message: isRecoveryCallback
                        ? "Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan reset yang baru."
                        : "Tautan autentikasi tidak valid atau sudah kedaluwarsa. Silakan mulai kembali dari halaman masuk.",
                    });
                  }
                }, 1500);
              }
            } else if (data.session) {
              router.replace(
          getSafeNextPath(new URLSearchParams(window.location.search).get("next")),
        );
            }
          })
          .catch((error: unknown) => {
            if (!active) return;
            setFeedback({
              kind: "error",
              message: getSafeAuthErrorMessage(
                error,
                "Kami tidak dapat memeriksa sesi Anda. Silakan coba lagi.",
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
      unsubscribe?.();
      if (callbackTimeout !== undefined) {
        window.clearTimeout(callbackTimeout);
      }
    };
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim();

    if (isRecoveryMode && !hasRecoverySession) {
      setFeedback({
        kind: "error",
        message:
          "Buka tautan reset yang masih berlaku dari email Anda sebelum mengatur kata sandi baru.",
      });
      return;
    }

    if (!isRecoveryMode && !isValidEmail(normalizedEmail)) {
      setFeedback({
        kind: "error",
        message: "Masukkan alamat email yang valid.",
      });
      return;
    }

    if (isRecoveryMode && password.length < 8) {
      setFeedback({
        kind: "error",
        message: "Kata sandi harus terdiri dari minimal 8 karakter.",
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
      if (isRecoveryMode) {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        router.replace(
          getSafeNextPath(new URLSearchParams(window.location.search).get("next")),
        );
        return;
      }

      isPasswordLoginInProgress.current = true;
      const { error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) throw error;

      persistRememberedEmail(normalizedEmail, rememberMe);
      await requestLoginNotification().catch(() => {});

      router.replace(
          getSafeNextPath(new URLSearchParams(window.location.search).get("next")),
        );
    } catch (error) {
      setFeedback({
        kind: "error",
        message: getSafeAuthErrorMessage(
          error,
          isRecoveryMode
            ? "Kata sandi belum dapat diperbarui. Minta tautan reset baru lalu coba lagi."
            : "Masuk belum berhasil. Periksa kembali email dan kata sandi Anda.",
        ),
      });
    } finally {
      isPasswordLoginInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  const showOAuthError = (message: string) => {
    setFeedback({ kind: "error", message });
  };

  const isBusy = isSubmitting || !supabase;

  return (
    <AuthPage
      title={isRecoveryMode ? "Atur kata sandi baru" : "Selamat datang kembali"}
      description={
        isRecoveryMode
          ? "Buat kata sandi baru untuk mengamankan akun HEC Anda."
          : "Masuk ke akun Haliyora English Course untuk melanjutkan belajar."
      }
      footer={
        isRecoveryMode ? (
          <>
            Belum menerima tautan?{" "}
            <Link className={styles.modeLink} href="/forgot-password">
              Minta tautan reset baru
            </Link>
          </>
        ) : (
          <>
            Belum memiliki akun?{" "}
            <Link className={styles.modeLink} href="/register">
              Daftar sekarang
            </Link>
          </>
        )
      }
    >
      <form
        aria-busy={isBusy || (isRecoveryMode && !hasRecoverySession)}
        className={styles.form}
        onSubmit={handleSubmit}
      >
        {!isRecoveryMode ? (
          <EmailField
            autoComplete="username"
            onChange={setEmail}
            value={email}
          />
        ) : null}
        <PasswordField
          autoComplete={
            isRecoveryMode ? "new-password" : "current-password"
          }
          minLength={isRecoveryMode ? 8 : undefined}
          onChange={setPassword}
          value={password}
        />
        {!isRecoveryMode ? (
          <div className={styles.forgotRow}>
            <label className={styles.rememberMe} htmlFor="auth-remember-me">
              <input
                checked={rememberMe}
                id="auth-remember-me"
                name="remember_me"
                onChange={(event) => setRememberMe(event.target.checked)}
                type="checkbox"
              />
              Ingat saya
            </label>
            <Link className={styles.forgotLink} href="/forgot-password">
              Lupa kata sandi?
            </Link>
          </div>
        ) : null}
        {feedback ? <AuthFeedbackMessage feedback={feedback} /> : null}
        <AuthSubmitButton
          busy={isSubmitting}
          disabled={
            !supabase || (isRecoveryMode && !hasRecoverySession)
          }
        >
          {isRecoveryMode ? "Simpan kata sandi baru" : "Masuk"}
        </AuthSubmitButton>
      </form>

      {!isRecoveryMode ? (
        <SocialAuthButtons
          disabled={isSubmitting}
          onError={showOAuthError}
          supabase={supabase}
        />
      ) : null}
    </AuthPage>
  );
}
