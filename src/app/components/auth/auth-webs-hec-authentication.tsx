"use client";

import Image from "next/image";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Github,
  LoaderCircle,
  LockKeyhole,
  Mail,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { Provider, SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./auth-webs-hec-authentication.module.css";

type AuthMode =
  | "sign-in"
  | "sign-up"
  | "forgot-password"
  | "update-password";
type SocialProvider = Extract<Provider, "google" | "facebook" | "github">;
type Feedback = { kind: "error" | "success"; message: string };

const socialProviders: { id: SocialProvider; label: string }[] = [
  { id: "google", label: "Google" },
  { id: "facebook", label: "Facebook" },
  { id: "github", label: "GitHub" },
];

export default function AuthWebsHecAuthentication() {
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeProvider, setActiveProvider] = useState<SocialProvider | null>(
    null,
  );
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    const callbackType = new URLSearchParams(
      window.location.hash.slice(1),
    ).get("type");

    if (callbackType === "recovery") {
      setMode("update-password");
    }

    try {
      const client = createSupabaseBrowserClient();
      setSupabase(client);

      void client.auth
        .getSession()
        .then(({ data, error }) => {
          if (error) throw error;

          if (callbackType === "recovery" && !data.session) {
            setFeedback({
              kind: "error",
              message:
                "This password reset link has expired. Request a new one to continue.",
            });
          } else if (callbackType !== "recovery" && data.session) {
            window.location.replace("/");
          }
        })
        .catch((error: unknown) => {
          setFeedback({
            kind: "error",
            message:
              error instanceof Error
                ? error.message
                : "We couldn't verify this authentication link.",
          });
        });
    } catch (error) {
      setFeedback({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "Authentication is not available right now.",
      });
    }
  }, []);

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFeedback(null);
    setPassword("");
    setShowPassword(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    try {
      if (!supabase) {
        throw new Error("Authentication is not available right now.");
      }

      if (mode === "sign-in") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;
        window.location.assign("/");
        return;
      }

      if (mode === "sign-up") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/login` },
        });

        if (error) throw error;

        if (data.session) {
          window.location.assign("/");
          return;
        }

        setFeedback({
          kind: "success",
          message:
            "Check your inbox for a confirmation link to finish creating your account.",
        });
        setPassword("");
        return;
      }

      if (mode === "update-password") {
        const { error } = await supabase.auth.updateUser({ password });

        if (error) throw error;
        window.location.assign("/");
        return;
      }

      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo: `${window.location.origin}/login` },
      );

      if (error) throw error;

      setFeedback({
        kind: "success",
        message:
          "If an account exists for that email, a password reset link is on its way.",
      });
    } catch (error) {
      setFeedback({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't complete that request. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSocialSignIn = async (provider: SocialProvider) => {
    setActiveProvider(provider);
    setFeedback(null);

    try {
      if (!supabase) {
        throw new Error("Authentication is not available right now.");
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/login` },
      });

      if (error) throw error;
    } catch (error) {
      setFeedback({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : `We couldn't connect to ${provider}. Please try again.`,
      });
      setActiveProvider(null);
    }
  };

  const isBusy = isSubmitting || activeProvider !== null;
  const isResetMode = mode === "forgot-password";
  const isUpdatePasswordMode = mode === "update-password";
  const isSignUpMode = mode === "sign-up";
  const heading = isResetMode
    ? "Forgot your password?"
    : isUpdatePasswordMode
      ? "Choose a new password"
      : isSignUpMode
        ? "Create your account"
        : "Welcome back";

  return (
    <main className={styles.page}>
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
          {heading}
        </h1>
        <p className={styles.intro}>
          {isResetMode
            ? "Enter your email and we'll send you a link to reset your password."
            : isUpdatePasswordMode
              ? "Choose a new password for your account."
              : isSignUpMode
                ? "Create an account to continue your learning journey."
                : "Sign in to continue your learning journey."}
        </p>

        <form
          aria-busy={isBusy}
          className={styles.form}
          onSubmit={handleSubmit}
        >
          {!isUpdatePasswordMode && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="auth-email">
                Email
              </label>
              <div className={styles.inputWrap}>
                <Mail className={styles.inputIcon} aria-hidden="true" />
                <input
                  autoCapitalize="none"
                  autoComplete={isSignUpMode ? "email" : "username"}
                  autoCorrect="off"
                  className={styles.input}
                  id="auth-email"
                  name="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  spellCheck={false}
                  type="email"
                  value={email}
                />
              </div>
            </div>
          )}

          {!isResetMode && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="auth-password">
                Password
              </label>
              <div className={styles.inputWrap}>
                <LockKeyhole className={styles.inputIcon} aria-hidden="true" />
                <input
                  autoComplete={
                    isSignUpMode || isUpdatePasswordMode
                      ? "new-password"
                      : "current-password"
                  }
                  className={`${styles.input} ${styles.passwordInput}`}
                  id="auth-password"
                  minLength={
                    isSignUpMode || isUpdatePasswordMode ? 8 : undefined
                  }
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className={styles.passwordToggle}
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
              {(isSignUpMode || isUpdatePasswordMode) && (
                <p className={styles.passwordHint}>
                  Use at least 8 characters. You can paste or use a password manager.
                </p>
              )}
            </div>
          )}

          {mode === "sign-in" && (
            <div className={styles.forgotRow}>
              <button
                className={styles.forgotLink}
                onClick={() => changeMode("forgot-password")}
                type="button"
              >
                Forgot password?
              </button>
            </div>
          )}

          {feedback && (
            <p
              className={`${styles.feedback} ${
                feedback.kind === "error"
                  ? styles.feedbackError
                  : styles.feedbackSuccess
              }`}
              role={feedback.kind === "error" ? "alert" : "status"}
            >
              {feedback.message}
            </p>
          )}

          <button
            className={styles.submitButton}
            disabled={isBusy || !supabase}
            type="submit"
          >
            {isSubmitting ? (
              <LoaderCircle
                className={styles.spinner}
                size={18}
                aria-hidden="true"
              />
            ) : null}
            {isResetMode
              ? "Send reset link"
              : isUpdatePasswordMode
                ? "Update password"
                : isSignUpMode
                  ? "Create account"
                  : "Sign in"}
            {!isSubmitting && !isResetMode ? (
              <ArrowRight size={17} aria-hidden="true" />
            ) : null}
          </button>
        </form>

        {!isResetMode && !isUpdatePasswordMode && (
          <>
            <div className={styles.divider} aria-hidden="true">
              <span>or continue with</span>
            </div>
            <div className={styles.socialButtons}>
              {socialProviders.map(({ id, label }) => (
                <button
                  className={styles.socialButton}
                  disabled={isBusy || !supabase}
                  key={id}
                  onClick={() => void handleSocialSignIn(id)}
                  type="button"
                >
                  {id === "google" ? (
                    <GoogleIcon />
                  ) : id === "facebook" ? (
                    <FacebookIcon />
                  ) : (
                    <Github
                      className={styles.socialIcon}
                      aria-hidden="true"
                    />
                  )}
                  {activeProvider === id ? "Connecting..." : label}
                </button>
              ))}
            </div>
          </>
        )}

        <p className={styles.footer}>
          {isResetMode ? (
            <>
              Remembered it?{" "}
              <button
                className={styles.modeLink}
                onClick={() => changeMode("sign-in")}
                type="button"
              >
                Back to sign in
              </button>
            </>
          ) : isUpdatePasswordMode ? (
            <>
              Need a new reset link?{" "}
              <button
                className={styles.modeLink}
                onClick={() => changeMode("forgot-password")}
                type="button"
              >
                Request another
              </button>
            </>
          ) : isSignUpMode ? (
            <>
              Already have an account?{" "}
              <button
                className={styles.modeLink}
                onClick={() => changeMode("sign-in")}
                type="button"
              >
                Sign in
              </button>
            </>
          ) : (
            <>
              Don&apos;t have an account?{" "}
              <button
                className={styles.modeLink}
                onClick={() => changeMode("sign-up")}
                type="button"
              >
                Create one
              </button>
            </>
          )}
        </p>

      </section>
    </main>
  );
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
