"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  ChevronDown,
  HelpCircle,
  LoaderCircle,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { quickFaqItems } from "@/data/dashboard-navigation";
import { whatsappUrl } from "@/data/site-content";

interface ChatSource {
  title?: string | null;
  category?: string | null;
  similarity?: number | null;
}

interface UiMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  question?: string;
  needsEscalation?: boolean;
  sources?: ChatSource[];
  isError?: boolean;
}

interface ChatApiResponse {
  session_id?: unknown;
  reply?: unknown;
  error?: unknown;
  needs_escalation?: unknown;
  sources?: unknown;
}

const SESSION_KEY = "hec_cs_session_id";
const SESSION_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

const WELCOME_MESSAGE: UiMessage = {
  id: "welcome",
  role: "assistant",
  text: "Halo, selamat datang di layanan informasi Haliyora English Course (HEC).\n1. Program & Jenjang HEC (mulai usia 3 tahun hingga dewasa, General English, TOEFL/IELTS, dan intensif 3 bulan di Pare).\n2. Kelas Reguler (mulai Rp100.000) & Kelas Privat 1-on-1.\n3. Alur Konsultasi, Pendaftaran & Promo HEC52.\n4. Katalog Produk & Merchandise HEC.\nTerima kasih telah menghubungi Haliyora English Course. Sampai jumpa kembali.!",
};

function createMessageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function readStoredSession(): string {
  if (typeof window === "undefined") return "";
  try {
    const saved = window.localStorage.getItem(SESSION_KEY);
    return saved && SESSION_ID_PATTERN.test(saved) ? saved : "";
  } catch {
    return "";
  }
}

function persistSession(sessionId: string) {
  try {
    window.localStorage.setItem(SESSION_KEY, sessionId);
  } catch {
    // Storage can be unavailable (private mode); the session still works in memory.
  }
}

function normalizeSources(value: unknown): ChatSource[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (typeof entry !== "object" || entry === null) return [];
    const source = entry as Record<string, unknown>;
    const title = typeof source.title === "string" ? source.title : null;
    const category = typeof source.category === "string" ? source.category : null;
    const similarity =
      typeof source.similarity === "number" && Number.isFinite(source.similarity)
        ? source.similarity
        : null;

    if (!title) return [];
    return [{ title, category, similarity }];
  });
}

function parseVerticalItems(text: string): {
  introLines: string[];
  numberedItems: { num: string; label: string }[];
  outroLines: string[];
} {
  const rawLines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const introLines: string[] = [];
  const numberedItems: { num: string; label: string }[] = [];
  const outroLines: string[] = [];

  for (const line of rawLines) {
    const match = line.match(/^(\d+)[.)]\s+(.+)$/);
    if (match) {
      numberedItems.push({ num: match[1], label: match[2].trim() });
    } else if (numberedItems.length === 0) {
      introLines.push(line);
    } else {
      outroLines.push(line);
    }
  }

  return { introLines, numberedItems, outroLines };
}

export function CsChatWidget() {
  const titleId = useId();
  const inputId = useId();
  const hintId = useId();
  const chatTabId = useId();
  const faqTabId = useId();
  const chatPanelId = useId();
  const faqPanelId = useId();
  const panelId = useId();
  const logId = useId();

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "faq">("chat");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showBubbleHint, setShowBubbleHint] = useState(true);

  const [sessionId, setSessionId] = useState<string>(readStoredSession);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([WELCOME_MESSAGE]);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatTabRef = useRef<HTMLButtonElement>(null);
  const faqTabRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const timer = window.setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      } else {
        faqTabRef.current?.focus();
      }
    }, 50);

    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    function handleOpenChat() {
      setShowBubbleHint(false);
      setOpen(true);
    }

    window.addEventListener("hec-open-chat", handleOpenChat);
    return () => window.removeEventListener("hec-open-chat", handleOpenChat);
  }, []);

  useEffect(() => {
    if (!open || activeTab !== "chat") return;
    const node = logRef.current;
    if (!node) return;

    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    node.scrollTo({ top: node.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages, loading, open, activeTab]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || loading) return;

      setInput("");
      setMessages((prev) => [
        ...prev,
        { id: createMessageId(), role: "user", text },
      ]);
      setLoading(true);

      try {
        const res = await fetch("/api/cs-chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            session_id: sessionId || undefined,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as ChatApiResponse;

        if (typeof data.session_id === "string" && data.session_id) {
          const nextSessionId = data.session_id;
          setSessionId(nextSessionId);
          persistSession(nextSessionId);
        }

        const reply =
          typeof data.reply === "string" && data.reply.trim()
            ? data.reply
            : typeof data.error === "string" && data.error.trim()
              ? data.error
              : "Maaf, terjadi kendala saat memproses pesan.";

        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId(),
            role: "assistant",
            text: reply,
            question: text,
            needsEscalation: data.needs_escalation === true,
            sources: normalizeSources(data.sources),
            isError: !res.ok,
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId(),
            role: "assistant",
            text: "Koneksi ke layanan CS HEC terputus. Silakan periksa koneksi Anda dan coba lagi.",
            question: text,
            isError: true,
          },
        ]);
      } finally {
        setLoading(false);
        inputRef.current?.focus();
      }
    },
    [loading, sessionId]
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await sendMessage(input);
  }

  function handleResetSession() {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage failures.
    }
    setSessionId("");
    setInput("");
    setMessages([WELCOME_MESSAGE]);
    inputRef.current?.focus();
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;

    event.preventDefault();
    const nextTab =
      event.key === "ArrowLeft" || event.key === "Home" ? "chat" : "faq";
    setActiveTab(nextTab);
    window.requestAnimationFrame(() => {
      (nextTab === "chat" ? chatTabRef : faqTabRef).current?.focus();
    });
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end sm:bottom-5 sm:right-5">
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-labelledby={titleId}
          className="mb-3 w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-[1.75rem] border border-teal-100/80 bg-white/95 shadow-2xl shadow-teal-900/10 backdrop-blur-sm sm:w-96"
        >
          <div className="relative flex items-center justify-between gap-2 overflow-hidden bg-gradient-to-r from-teal-600 via-cyan-600 to-sky-500 px-4 py-3.5 text-white">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.35),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(253,224,71,0.25),transparent_40%)]" />
            <div className="relative flex min-w-0 items-center gap-3">
              <div className="h-11 w-11 shrink-0 rounded-2xl bg-white/95 p-1 shadow-sm ring-1 ring-white/60">
                <Image
                  src="/icon-logo-H.png"
                  alt=""
                  aria-hidden="true"
                  width={40}
                  height={40}
                  className="h-full w-full rounded-xl object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-50/90">
                  Haliyora English Course
                </p>
                <h2 id={titleId} className="truncate text-sm font-bold leading-tight">
                  Assistant haiya
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-cyan-50">
                  <span className="h-2 w-2 rounded-full bg-amber-300" aria-hidden="true" />
                  Online &middot; Admin HEC siap membantu
                </p>
              </div>
            </div>

            <div className="relative flex shrink-0 items-center">
              <button
                type="button"
                onClick={handleResetSession}
                className={`flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 motion-reduce:transition-none ${FOCUS_RING}`}
                title="Mulai sesi baru"
                aria-label="Mulai sesi chat baru"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={`flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 motion-reduce:transition-none ${FOCUS_RING}`}
                aria-label="Tutup widget CS dan FAQ"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-b from-teal-50/70 via-white to-amber-50/40 px-3 pt-3">
            <div
              role="tablist"
              aria-label="Mode bantuan"
              className="grid grid-cols-2 gap-1 rounded-2xl border border-teal-100 bg-white/80 p-1 text-xs font-semibold shadow-sm"
            >
              <button
                type="button"
                ref={chatTabRef}
                role="tab"
                id={chatTabId}
                aria-selected={activeTab === "chat"}
                aria-controls={chatPanelId}
                tabIndex={activeTab === "chat" ? 0 : -1}
                onClick={() => setActiveTab("chat")}
                onKeyDown={handleTabKeyDown}
                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl transition-all motion-reduce:transition-none ${
                  activeTab === "chat"
                    ? "bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-teal-50 hover:text-teal-700"
                } ${FOCUS_RING}`}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chat CS</span>
              </button>
              <button
                type="button"
                ref={faqTabRef}
                role="tab"
                id={faqTabId}
                aria-selected={activeTab === "faq"}
                aria-controls={faqPanelId}
                tabIndex={activeTab === "faq" ? 0 : -1}
                onClick={() => setActiveTab("faq")}
                onKeyDown={handleTabKeyDown}
                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl transition-all motion-reduce:transition-none ${
                  activeTab === "faq"
                    ? "bg-gradient-to-r from-amber-300 to-yellow-200 text-slate-900 shadow-sm"
                    : "text-slate-600 hover:bg-amber-50 hover:text-amber-700"
                } ${FOCUS_RING}`}
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                <span>FAQ Cepat</span>
              </button>
            </div>
          </div>

          {activeTab === "chat" ? (
            <div
              role="tabpanel"
              id={chatPanelId}
              aria-labelledby={chatTabId}
              className={`bg-gradient-to-b from-white via-white to-teal-50/30 ${FOCUS_RING}`}
            >
              <div
                ref={logRef}
                id={logId}
                role="log"
                aria-live="polite"
                aria-relevant="additions"
                aria-label="Percakapan dengan asisten HEC"
                className="h-80 max-h-[45vh] space-y-3 overflow-y-auto px-4 py-3 text-sm"
              >
                <ol className="space-y-3">
                  {messages.map((message) => {
                    if (message.role === "user") {
                      return (
                        <li key={message.id} className="flex justify-end">
                          <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-gradient-to-r from-teal-600 to-sky-600 px-3.5 py-2.5 leading-relaxed text-white shadow-sm">
                            {message.text}
                          </div>
                        </li>
                      );
                    }

                    const { introLines, numberedItems, outroLines } =
                      parseVerticalItems(message.text);

                    return (
                      <li key={message.id} className="flex justify-start">
                        <div
                          className={`max-w-[90%] space-y-2 rounded-2xl rounded-bl-sm px-3.5 py-2.5 leading-relaxed shadow-sm ${
                            message.isError
                              ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200"
                              : "bg-white text-slate-800 ring-1 ring-teal-100"
                          }`}
                        >
                          {introLines.map((line, index) => (
                            <p key={`intro-${index}`} className="font-medium text-slate-900">
                              {line}
                            </p>
                          ))}

                          {numberedItems.length > 0 && (
                            <ol className="flex flex-col gap-1.5">
                              {numberedItems.map((item) => (
                                <li key={`${message.id}-${item.num}`}>
                                  <button
                                    type="button"
                                    disabled={loading}
                                    onClick={() => sendMessage(item.label)}
                                    className={`w-full min-h-11 rounded-xl border border-teal-100 bg-gradient-to-r from-white to-teal-50/60 px-2.5 py-2 text-left transition-colors hover:border-teal-300 hover:from-teal-50 hover:to-cyan-50 disabled:opacity-50 motion-reduce:transition-none ${FOCUS_RING}`}
                                    title="Klik untuk menanyakan poin ini"
                                  >
                                    <span className="mr-1.5 font-bold text-teal-700">
                                      {item.num}.
                                    </span>
                                    <span className="text-slate-700">{item.label}</span>
                                  </button>
                                </li>
                              ))}
                            </ol>
                          )}

                          {numberedItems.length === 0 && introLines.length === 0 && (
                            <p className="whitespace-pre-line">{message.text}</p>
                          )}

                          {outroLines.map((line, index) => (
                            <p key={`outro-${index}`} className="text-xs text-slate-600">
                              {line}
                            </p>
                          ))}

                          {message.needsEscalation && (
                            <div className="space-y-1 rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 px-2.5 py-2">
                              <p className="text-xs font-medium text-slate-700">
                                Konfirmasi detail/pendaftaran dapat dilanjutkan ke admin resmi
                                HEC.
                              </p>
                              <a
                                href={whatsappUrl(
                                  `Halo HEC, saya ingin melanjutkan konsultasi dari chat website. Pertanyaan: ${(
                                    message.question ?? message.text
                                  ).slice(0, 300)}`
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className={`inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-teal-700 underline decoration-teal-300 underline-offset-2 hover:text-teal-800 ${FOCUS_RING}`}
                              >
                                Lanjutkan ke WhatsApp
                              </a>
                            </div>
                          )}

                          {message.sources && message.sources.length > 0 && (
                            <details className="text-xs">
                              <summary
                                className={`cursor-pointer rounded font-semibold text-teal-700 ${FOCUS_RING}`}
                              >
                                Sumber informasi ({message.sources.length})
                              </summary>
                              <ul className="mt-1 space-y-1 text-slate-600">
                                {message.sources.map((source, index) => (
                                  <li key={`${message.id}-source-${index}`}>
                                    <span className="font-medium">
                                      {source.title ?? "Informasi HEC"}
                                    </span>
                                    {source.category ? (
                                      <span> &middot; {source.category}</span>
                                    ) : null}
                                  </li>
                                ))}
                              </ul>
                            </details>
                          )}
                        </div>
                      </li>
                    );
                  })}

                  {loading && (
                    <li>
                      <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-xs text-slate-600 ring-1 ring-teal-100">
                        <LoaderCircle
                          className="h-4 w-4 animate-spin text-teal-600 motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                        Tunggu sebentar yah...
                      </div>
                    </li>
                  )}
                </ol>
              </div>

              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-teal-100 bg-gradient-to-r from-teal-50/70 via-white to-amber-50/50 p-2.5"
              >
                <label htmlFor={inputId} className="sr-only">
                  Tulis pertanyaan Anda
                </label>
                <input
                  id={inputId}
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Tulis pertanyaan Anda..."
                  autoComplete="off"
                  enterKeyHint="send"
                  maxLength={2000}
                  aria-describedby={hintId}
                  className={`min-h-11 flex-1 rounded-full border border-teal-200 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-500 focus:border-teal-500 sm:text-sm ${FOCUS_RING}`}
                />
                <p id={hintId} className="sr-only">
                  Tekan Enter untuk mengirim pesan.
                </p>
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-sm transition-all hover:from-teal-700 hover:to-cyan-700 disabled:opacity-50 motion-reduce:transition-none ${FOCUS_RING}`}
                  aria-label="Kirim pesan"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          ) : (
            <div
              role="tabpanel"
              id={faqPanelId}
              aria-labelledby={faqTabId}
              className={`h-80 max-h-[45vh] space-y-2 overflow-y-auto bg-gradient-to-b from-white to-amber-50/30 px-4 pb-4 pt-3 ${FOCUS_RING}`}
            >
              {quickFaqItems.map((item, index) => {
                const isOpen = openFaqIdx === index;
                const answerId = `${faqPanelId}-answer-${item.id}`;
                return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-teal-100 bg-white/90 shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      className={`flex min-h-11 w-full items-center justify-between p-3 text-left text-sm font-semibold text-slate-800 transition-colors hover:bg-teal-50/70 motion-reduce:transition-none ${FOCUS_RING}`}
                    >
                      <span className="pr-2">{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-teal-600 transition-transform motion-reduce:transition-none ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div
                        id={answerId}
                        className="border-t border-teal-100 bg-gradient-to-b from-white to-amber-50/20 px-3 pb-3 pt-2 text-sm leading-relaxed text-slate-600"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="flex items-center gap-2.5">
        {!open && showBubbleHint && (
          <div className="relative max-w-[230px] rounded-2xl rounded-br-sm border border-amber-200/80 bg-gradient-to-br from-amber-100 via-yellow-50 to-white px-3.5 py-2.5 text-xs text-slate-800 shadow-lg shadow-amber-900/5">
            <button
              type="button"
              onClick={() => setShowBubbleHint(false)}
              className={`absolute -left-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm leading-none text-slate-600 shadow-sm ring-1 ring-amber-200 hover:bg-amber-50 ${FOCUS_RING}`}
              aria-label="Tutup gelembung bantuan"
            >
              <span aria-hidden="true">&times;</span>
            </button>
            <p className="font-semibold text-teal-800">Butuh bantuan belajar?</p>
            <p className="mt-0.5 text-slate-600">
              Chat haiya &amp; FAQ Cepat
            </p>
          </div>
        )}

        <button
          type="button"
          ref={triggerRef}
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls={panelId}
          aria-haspopup="dialog"
          aria-label={open ? "Tutup Chat haiya dan FAQ Cepat" : "Buka Chat haiya dan FAQ Cepat"}
          className={`group relative flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-600 via-cyan-600 to-sky-600 p-1.5 pr-4 text-white shadow-xl shadow-teal-900/20 transition-all hover:scale-[1.02] hover:from-teal-700 hover:via-cyan-700 hover:to-sky-700 motion-reduce:transition-none motion-reduce:hover:scale-100 ${FOCUS_RING}`}
        >
          <span className="absolute -inset-0.5 -z-10 rounded-full bg-gradient-to-r from-amber-200/40 to-yellow-100/30 blur-sm" aria-hidden="true" />
          <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-sm ring-2 ring-white/70">
            <Image
              src="/icon-logo-H.png"
              alt=""
              aria-hidden="true"
              width={44}
              height={44}
              className="h-full w-full object-contain"
            />
          </span>
          <span className="text-left">
            <span className="block text-xs font-bold leading-none">TANYA HAIYA</span>
            <span className="mt-1 block text-[10px] font-medium text-cyan-50">Assistant Ai</span>
          </span>
        </button>
      </div>
    </div>
  );
}

export default CsChatWidget;
