import { NextRequest, NextResponse } from "next/server";

const RAG_SERVICE_URL = (process.env.RAG_SERVICE_URL ?? "http://127.0.0.1:5001").replace(
  /\/+$/,
  ""
);
const MAX_MESSAGE_LENGTH = 2000;
const REQUEST_TIMEOUT_MS = 120_000;
const SESSION_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface RagSource {
  title?: string | null;
  category?: string | null;
  similarity?: number | null;
}

interface RagChatResponse {
  session_id?: unknown;
  reply?: unknown;
  needs_escalation?: unknown;
  sources?: unknown;
  error?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeSources(value: unknown): RagSource[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const title = typeof entry.title === "string" ? entry.title : null;
    const category = typeof entry.category === "string" ? entry.category : null;
    const similarity =
      typeof entry.similarity === "number" && Number.isFinite(entry.similarity)
        ? entry.similarity
        : null;

    if (!title) return [];
    return [{ title, category, similarity }];
  });
}

export async function POST(req: NextRequest) {
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json(
      { error: "Format pesan tidak didukung." },
      { status: 415 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Pesan tidak dapat dibaca. Silakan coba kembali." },
      { status: 400 }
    );
  }

  if (!isRecord(body)) {
    return NextResponse.json(
      { error: "Format pesan tidak didukung." },
      { status: 400 }
    );
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!message) {
    return NextResponse.json(
      { error: "Pesan tidak boleh kosong." },
      { status: 400 }
    );
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: `Pesan maksimal ${MAX_MESSAGE_LENGTH} karakter.` },
      { status: 400 }
    );
  }

  let sessionId: string | undefined;
  if (typeof body.session_id === "string" && body.session_id.trim()) {
    const candidate = body.session_id.trim();
    if (!SESSION_ID_PATTERN.test(candidate)) {
      return NextResponse.json(
        { error: "Sesi chat tidak valid. Silakan mulai sesi baru." },
        { status: 400 }
      );
    }
    sessionId = candidate;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const upstream = await fetch(`${RAG_SERVICE_URL}/api/v1/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, session_id: sessionId }),
      cache: "no-store",
      signal: controller.signal,
    });

    const raw = (await upstream.json().catch(() => ({}))) as RagChatResponse;
    const upstreamError =
      typeof raw.error === "string" && raw.error.trim() ? raw.error : null;

    if (!upstream.ok) {
      console.error(`RAG service returned HTTP ${upstream.status}.`);
      return NextResponse.json(
        {
          error: upstreamError ?? "Layanan CS AI mengembalikan respons error.",
          session_id: typeof raw.session_id === "string" ? raw.session_id : sessionId,
        },
        { status: upstream.status }
      );
    }

    const reply = typeof raw.reply === "string" ? raw.reply.trim() : "";
    if (!reply) {
      console.error("RAG service returned an invalid chat response.");
      return NextResponse.json(
        { error: "Respons chat belum dapat diproses. Silakan coba kembali." },
        { status: 502 }
      );
    }

    const responseSessionId =
      typeof raw.session_id === "string" && raw.session_id
        ? raw.session_id
        : (sessionId ?? "");

    return NextResponse.json(
      {
        session_id: responseSessionId,
        reply,
        needs_escalation: raw.needs_escalation === true,
        sources: normalizeSources(raw.sources),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    console.error(
      "Unable to reach the HEC RAG service.",
      err instanceof Error ? err.message : "Unknown error"
    );
    return NextResponse.json(
      {
        error: isAbort
          ? "Respons AI melebihi batas waktu (timeout)."
          : "Layanan CS AI sedang tidak tersedia.",
      },
      { status: isAbort ? 504 : 502 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
