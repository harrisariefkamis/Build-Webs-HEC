import { createTransport } from "nodemailer";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const runtime = "nodejs";

function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const requestUrl = new URL(request.url);
    const protocol =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
      requestUrl.protocol.slice(0, -1);
    const host = request.headers.get("host") || requestUrl.host;
    const expectedOrigin = new URL(`${protocol}://${host}`).origin;

    return new URL(origin).origin === expectedOrigin;
  } catch {
    return false;
  }
}

function getSmtpConfig() {
  const host = process.env.HEC_SMTP_HOST?.trim();
  const port = Number(process.env.HEC_SMTP_PORT);
  const username = process.env.HEC_SMTP_USER;
  const password = process.env.HEC_SMTP_PASSWORD;
  const from = process.env.HEC_SMTP_FROM?.trim();

  if (
    !host ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !username ||
    !password ||
    !from
  ) {
    return null;
  }

  return { host, port, username, password, from };
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Permintaan tidak diizinkan." },
      { status: 403 },
    );
  }

  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  ) {
    return NextResponse.json(
      { error: "Format permintaan tidak didukung." },
      { status: 415 },
    );
  }

  const supabaseConfig = getSupabaseConfig();
  if (!supabaseConfig) {
    return NextResponse.json(
      { error: "Layanan autentikasi belum tersedia." },
      { status: 503 },
    );
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(
    supabaseConfig.url,
    supabaseConfig.key,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    if (authError.name === "AuthSessionMissingError") {
      return NextResponse.json(
        { error: "Sesi masuk tidak ditemukan." },
        { status: 401 },
      );
    }

    console.error(
      "Could not verify the session for a login notification.",
      authError.name,
    );
    return NextResponse.json(
      { error: "Sesi tidak dapat diverifikasi. Silakan masuk kembali." },
      { status: 503 },
    );
  }

  if (!user) {
    return NextResponse.json(
      { error: "Sesi masuk tidak ditemukan." },
      { status: 401 },
    );
  }

  if (!user.email || !user.email_confirmed_at) {
    return NextResponse.json(
      { error: "Email akun belum terverifikasi." },
      { status: 422 },
    );
  }

  const smtp = getSmtpConfig();
  if (!smtp) {
    return NextResponse.json(
      { error: "Layanan email belum dikonfigurasi." },
      { status: 503 },
    );
  }

  const { data: canSend, error: rateLimitError } = await supabase.rpc(
    "claim_login_notification_slot",
  );

  if (rateLimitError) {
    console.error(
      "Could not claim a login notification slot.",
      rateLimitError.code,
    );
    return NextResponse.json(
      { error: "Pemberitahuan email belum dapat diproses." },
      { status: 503 },
    );
  }

  if (!canSend) {
    return NextResponse.json({ status: "throttled" });
  }

  const transporter = createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: { user: smtp.username, pass: smtp.password },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const loginTime = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  const resetUrl = new URL("/forgot-password", request.url).toString();

  try {
    await transporter.sendMail({
      from: { name: "Haliyora English Course", address: smtp.from },
      to: user.email,
      subject: "Pemberitahuan masuk ke akun HEC",
      text: [
        "Halo,",
        "",
        `Kami mendeteksi aktivitas masuk ke akun Haliyora English Course pada ${loginTime} WIB.`,
        "",
        "Jika Anda tidak mengenali aktivitas ini, segera amankan akun yang digunakan untuk masuk. Untuk akun email dan kata sandi, Anda dapat mengatur ulang kata sandi melalui:",
        resetUrl,
        "",
        "Email ini dikirim otomatis. Mohon jangan membalas pesan ini.",
      ].join("\n"),
    });
  } catch (error) {
    console.error(
      "HEC login notification delivery failed.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "Email pemberitahuan belum dapat dikirim." },
      { status: 503 },
    );
  } finally {
    transporter.close();
  }

  return NextResponse.json({ status: "sent" });
}
