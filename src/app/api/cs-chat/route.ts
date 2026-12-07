import { NextResponse } from 'next/server';

const MAX_MESSAGE_LENGTH = 2000;
const SESSION_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const REQUEST_TIMEOUT_MS = 45_000;

type ChatServiceResponse = {
  session_id: string;
  reply: string;
  needs_escalation: boolean;
  sources: {
    title: string;
    category: string;
    similarity: number | null;
  }[];
};

function isChatServiceResponse(value: unknown): value is ChatServiceResponse {
  if (!value || typeof value !== 'object') return false;
  const response = value as Partial<ChatServiceResponse>;
  return (
    typeof response.session_id === 'string' &&
    typeof response.reply === 'string' &&
    typeof response.needs_escalation === 'boolean' &&
    Array.isArray(response.sources) &&
    response.sources.every(
      (source) =>
        source !== null &&
        typeof source === 'object' &&
        typeof source.title === 'string' &&
        typeof source.category === 'string' &&
        (source.similarity === null || typeof source.similarity === 'number'),
    )
  );
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return NextResponse.json(
      { error: 'Format pesan tidak didukung.' },
      { status: 415 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Pesan tidak dapat dibaca. Silakan coba kembali.' },
      { status: 400 },
    );
  }

  if (!payload || typeof payload !== 'object') {
    return NextResponse.json(
      { error: 'Format pesan tidak valid.' },
      { status: 400 },
    );
  }

  const { message, session_id: sessionId } = payload as {
    message?: unknown;
    session_id?: unknown;
  };
  if (typeof message !== 'string' || !message.trim()) {
    return NextResponse.json(
      { error: 'Tulis pertanyaan sebelum mengirim.' },
      { status: 400 },
    );
  }
  if (message.trim().length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: `Pesan maksimal ${MAX_MESSAGE_LENGTH} karakter.` },
      { status: 400 },
    );
  }
  if (
    sessionId !== undefined &&
    (typeof sessionId !== 'string' || !SESSION_ID_PATTERN.test(sessionId))
  ) {
    return NextResponse.json(
      { error: 'Sesi chat tidak valid. Muat ulang halaman untuk mencoba lagi.' },
      { status: 400 },
    );
  }

  const serviceUrl = process.env.RAG_SERVICE_URL ?? 'http://127.0.0.1:5001';
  let endpoint: URL;
  try {
    endpoint = new URL('/api/v1/chat', serviceUrl);
  } catch {
    console.error('RAG_SERVICE_URL must be a valid absolute URL.');
    return NextResponse.json(
      { error: 'Layanan chat belum dikonfigurasi dengan benar.' },
      { status: 503 },
    );
  }

  if (endpoint.protocol !== 'http:' && endpoint.protocol !== 'https:') {
    return NextResponse.json(
      { error: 'Layanan chat belum dikonfigurasi dengan benar.' },
      { status: 503 },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: message.trim(),
        ...(sessionId ? { session_id: sessionId } : {}),
      }),
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(`RAG service returned HTTP ${response.status}.`);
      return NextResponse.json(
        {
          error:
            response.status === 503
              ? 'Layanan chat belum siap. Coba lagi sebentar.'
              : 'Chat belum dapat menjawab saat ini. Silakan coba kembali.',
        },
        { status: response.status === 503 ? 503 : 502 },
      );
    }

    let result: unknown;
    try {
      result = await response.json();
    } catch (error) {
      if (controller.signal.aborted) throw error;
      console.error('RAG service returned invalid JSON.');
      return NextResponse.json(
        { error: 'Respons chat belum dapat diproses. Silakan coba kembali.' },
        { status: 502 },
      );
    }
    if (!isChatServiceResponse(result) || !result.reply.trim()) {
      console.error('RAG service returned an invalid chat response.');
      return NextResponse.json(
        { error: 'Respons chat belum dapat diproses. Silakan coba kembali.' },
        { status: 502 },
      );
    }

    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    if (controller.signal.aborted) {
      return NextResponse.json(
        { error: 'Chat membutuhkan waktu terlalu lama. Silakan coba kembali.' },
        { status: 504 },
      );
    }

    console.error(
      'Unable to reach the HEC RAG service.',
      error instanceof Error ? error.message : 'Unknown error',
    );
    return NextResponse.json(
      { error: 'Layanan chat belum dapat dihubungi. Silakan coba kembali.' },
      { status: 503 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
