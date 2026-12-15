"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSafeAuthErrorMessage } from "@/app/components/auth/auth-ui";

interface VerifyEmailClientProps {
  initialEmail: string;
  hasActiveSession: boolean;
}

export default function VerifyEmailClient({
  initialEmail,
  hasActiveSession,
}: VerifyEmailClientProps) {
  const router = useRouter();
  const [supabase, setSupabase] = useState<
    ReturnType<typeof createSupabaseBrowserClient> | null
  >(null);
  const [email, setEmail] = useState(initialEmail);
  const [cooldown, setCooldown] = useState(0);
  const [status, setStatus] =
    useState<{
      kind: "success" | "error";
      message: string;
    } | null>(null);
  const [isResending, setIsResending] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;
      try {
        setSupabase(createSupabaseBrowserClient());
      } catch {
        // Browser storage can be unavailable in private or restricted contexts.
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (cooldown > 0) {
      timerRef.current = window.setInterval(() => {
        setCooldown((c) => Math.max(0, c - 1));
      }, 1000);
    }
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [cooldown]);

  const canResend = cooldown === 0 && !isResending;

  const handleResend = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!supabase) return;
    setIsResending(true);
    setStatus(null);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: trimmed,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (error) throw error;
      setStatus({ kind: "success", message: "Email verifikasi telah dikirim kembali. Silakan periksa kotak masuk Anda." });
      setCooldown(60);
    } catch (error) {
      setStatus({
        kind: "error",
        message: getSafeAuthErrorMessage(
          error,
          "Gagal mengirim ulang email verifikasi. Silakan coba lagi nanti.",
        ),
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setStatus({
        kind: "error",
        message: getSafeAuthErrorMessage(
          error,
          "Gagal keluar sesi. Silakan coba lagi.",
        ),
      });
      return;
    }
    router.push("/login");
    router.refresh();
  };

  // Determine the page content based on hasActiveSession
  let pageContent: React.ReactNode;
  if (hasActiveSession) {
    pageContent = (
      <>
        <p className="text-gray-600 text-center mb-4">
          Alamat email Anda sudah terverifikasi. Anda dapat langsung login.
        </p>
        <button
          onClick={handleSignOut}
          className="w-full py-2 px-4 bg-red-500 text-white rounded-md text-sm font-medium hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
        >
          Keluar sesi
        </button>
      </>
    );
  } else {
    pageContent = (
      <>
        <p className="text-gray-600 text-center mb-4">
          Masukkan email untuk mengirim ulang tautan verifikasi, atau gunakan
          email yang terdaftar: <span className="font-medium text-blue-600">
            {email || initialEmail}
          </span>.
        </p>

        <form onSubmit={handleResend} className="mt-4">
          <div className="mb-4">
            <label
              htmlFor="email-input"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email
            </label>
            <input
              id="email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent sm:text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={!canResend}
            className="w-full py-2 px-4 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-disabled={!canResend}
          >
            {canResend ? `Kirim ulang dalam ${cooldown} detik` : "Kirim Ulang Email Verifikasi"}
          </button>
        </form>

        {status && (
          <div className="mt-4 p-3 rounded-md" role="status" aria-live="polite">
            {status.kind === "success"
              ? (
                <p className="text-green-600 font-medium">{status.message}</p>
              ) : (
                <p className="text-red-600 font-medium">{status.message}</p>
              )
            }
          </div>
        )}

        {hasActiveSession ? (
          <>
            <p className="mt-4 text-sm text-gray-500 text-center">
              Sudah memiliki akun? <a href="/login" className="font-medium text-blue-600 underline">
                Masuk di sini
              </a>
            </p>
          </>
        ) : (
          <>
            <p className="mt-4 text-sm text-gray-500 text-center">
              Belum memiliki akun? <a href="/login" className="font-medium text-blue-600 underline">
                Buat akun di sini
              </a>
            </p>
          </>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          {hasActiveSession ? "Akun Sudah Terverifikasi" : "Verifikasi Email"}
        </h2>
        {pageContent}
      </div>
    </div>
  );
}