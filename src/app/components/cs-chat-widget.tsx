'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { LoaderCircle, MessageCircle, Send, X } from 'lucide-react';
import { whatsappUrl } from '@/data/site-content';

type ChatSource = {
  title: string;
  category: string;
  similarity: number | null;
};

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: ChatSource[];
  needsEscalation?: boolean;
};

type ChatResponse = {
  session_id: string;
  reply: string;
  needs_escalation: boolean;
  sources: ChatSource[];
};

const SESSION_STORAGE_KEY = 'hec-cs-chat-session-id';
const welcomeMessage: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Halo! Saya asisten Haliyora. Tanyakan program belajar atau Produk HEC. Untuk harga, promo, jadwal, dan ketersediaan terbaru, saya akan arahkan ke admin.',
};

function createSessionId() {
  const cryptoApi = window.crypto;
  if (typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID();
  }

  const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'));
  return [
    hex.slice(0, 4).join(''),
    hex.slice(4, 6).join(''),
    hex.slice(6, 8).join(''),
    hex.slice(8, 10).join(''),
    hex.slice(10).join(''),
  ].join('-');
}

function isValidChatResponse(value: unknown): value is ChatResponse {
  if (!value || typeof value !== 'object') return false;
  const response = value as Partial<ChatResponse>;
  return (
    typeof response.session_id === 'string' &&
    typeof response.reply === 'string' &&
    typeof response.needs_escalation === 'boolean' &&
    Array.isArray(response.sources)
  );
}

export default function CsChatWidget() {
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    let id = '';
    try {
      const savedId = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (
        savedId &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          savedId,
        )
      ) {
        id = savedId;
      } else {
        id = createSessionId();
        window.localStorage.setItem(SESSION_STORAGE_KEY, id);
      }
    } catch {
      id = createSessionId();
    }
    const frame = window.requestAnimationFrame(() => setSessionId(id));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      inputRef.current?.focus();
      const closeOnEscape = (event: globalThis.KeyboardEvent) => {
        if (event.key === 'Escape') setIsOpen(false);
      };
      window.addEventListener('keydown', closeOnEscape);
      return () => window.removeEventListener('keydown', closeOnEscape);
    }
    if (wasOpenRef.current) triggerRef.current?.focus();
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, isLoading]);

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message || !sessionId || isLoading) return;

    setError('');
    setDraft('');
    setIsLoading(true);
    setMessages((current) => [
      ...current,
      {
        id: `${Date.now()}-user`,
        role: 'user',
        content: message,
      },
    ]);

    try {
      const response = await fetch('/api/cs-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, session_id: sessionId }),
        cache: 'no-store',
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const serviceError =
          result && typeof result === 'object' && 'error' in result
            ? result.error
            : null;
        throw new Error(
          typeof serviceError === 'string'
            ? serviceError
            : 'Chat belum dapat menjawab. Silakan coba kembali.',
        );
      }
      if (!isValidChatResponse(result)) {
        throw new Error('Respons chat tidak valid. Silakan coba kembali.');
      }

      setSessionId(result.session_id);
      setMessages((current) => [
        ...current,
        {
          id: `${Date.now()}-assistant`,
          role: 'assistant',
          content: result.reply,
          sources: result.sources,
          needsEscalation: result.needs_escalation,
        },
      ]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Chat belum dapat menjawab. Silakan coba kembali.',
      );
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const submitOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
      return;
    }
    event.currentTarget.form?.requestSubmit();
  };

  return (
    <div className="cs-chat-widget">
      {isOpen && (
        <section
          className="cs-chat-panel"
          id={panelId}
          aria-labelledby={`${panelId}-title`}
        >
          <header className="cs-chat-header">
            <div className="cs-chat-header-copy">
              <span className="cs-chat-status" aria-hidden="true" />
              <div>
                <h2 id={`${panelId}-title`}>Asisten Haliyora</h2>
                <p>Informasi program dan Produk HEC</p>
              </div>
            </div>
            <button
              className="cs-chat-close"
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup chat"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </header>

          <div
            className="cs-chat-log"
            ref={logRef}
            role="log"
            aria-label="Percakapan dengan asisten Haliyora"
            aria-relevant="additions"
          >
            <ol className="cs-chat-messages">
              {messages.map((message) => (
                <li
                  className={`cs-chat-message cs-chat-message-${message.role}`}
                  key={message.id}
                >
                  <p>{message.content}</p>
                  {message.sources && message.sources.length > 0 && (
                    <details className="cs-chat-sources">
                      <summary>
                        Sumber informasi ({message.sources.length})
                      </summary>
                      <ul>
                        {message.sources.map((source, index) => (
                          <li key={`${source.title}-${index}`}>
                            <span>{source.title}</span>
                            <small>{source.category}</small>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                  {message.needsEscalation && (
                    <a
                      className="cs-chat-whatsapp"
                      href={whatsappUrl(
                        `Halo Haliyora, saya ingin melanjutkan konsultasi dari chat website. Pertanyaan: ${message.content.slice(0, 500)}`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Lanjutkan ke WhatsApp
                    </a>
                  )}
                </li>
              ))}
              {isLoading && (
                <li className="cs-chat-message cs-chat-message-assistant cs-chat-loading">
                  <LoaderCircle size={16} aria-hidden="true" />
                  <span>Menyiapkan jawaban…</span>
                </li>
              )}
            </ol>
          </div>

          <form className="cs-chat-form" onSubmit={sendMessage}>
            <label htmlFor={`${panelId}-input`}>Tulis pertanyaan</label>
            <div className="cs-chat-input-row">
              <textarea
                id={`${panelId}-input`}
                ref={inputRef}
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value);
                  if (error) setError('');
                }}
                onKeyDown={submitOnEnter}
                maxLength={2000}
                rows={2}
                placeholder="Contoh: program untuk remaja"
                aria-describedby={`${panelId}-hint`}
                disabled={!sessionId || isLoading}
              />
              <button
                className="cs-chat-send"
                type="submit"
                aria-label="Kirim pertanyaan"
                disabled={!sessionId || !draft.trim() || isLoading}
              >
                {isLoading ? (
                  <LoaderCircle size={19} aria-hidden="true" />
                ) : (
                  <Send size={19} aria-hidden="true" />
                )}
              </button>
            </div>
            <p className="cs-chat-hint" id={`${panelId}-hint`}>
              Enter untuk mengirim, Shift+Enter untuk baris baru.
            </p>
            {error && (
              <p className="cs-chat-error" role="alert">
                {error}
              </p>
            )}
          </form>
        </section>
      )}

      <button
        className="cs-chat-trigger"
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setIsOpen((current) => !current)}
      >
        {isOpen ? (
          <X size={20} aria-hidden="true" />
        ) : (
          <MessageCircle size={20} aria-hidden="true" />
        )}
        <span>{isOpen ? 'Tutup chat' : 'Tanya Haliyora'}</span>
      </button>
    </div>
  );
}
