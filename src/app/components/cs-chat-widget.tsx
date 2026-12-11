'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  ArrowUpRight,
  CircleHelp,
  LoaderCircle,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { quickFaqItems } from '@/data/dashboard-navigation';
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
const BUBBLE_DISMISSED_KEY = 'hec-cs-bubble-dismissed';
const welcomeMessage: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: 'Halo! Saya Haiya, asisten Haliyora. Mau tanya apa hari ini?',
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
  const [activeTab, setActiveTab] = useState<'chat' | 'faq'>('chat');
  const [showBubble, setShowBubble] = useState(true);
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
    let bubbleHidden = false;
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
      bubbleHidden = window.sessionStorage.getItem(BUBBLE_DISMISSED_KEY) === '1';
    } catch {
      id = createSessionId();
    }
    const frame = window.requestAnimationFrame(() => {
      setSessionId(id);
      if (bubbleHidden) setShowBubble(false);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      if (activeTab === 'chat') {
        inputRef.current?.focus();
      }
      const closeOnEscape = (event: globalThis.KeyboardEvent) => {
        if (event.key === 'Escape') setIsOpen(false);
      };
      window.addEventListener('keydown', closeOnEscape);
      return () => window.removeEventListener('keydown', closeOnEscape);
    }
    if (wasOpenRef.current) triggerRef.current?.focus();
    return undefined;
  }, [isOpen, activeTab]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, isLoading, activeTab]);

  const dismissBubble = () => {
    setShowBubble(false);
    try {
      window.sessionStorage.setItem(BUBBLE_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  };

  const sendMessageText = async (rawMessage: string) => {
    const message = rawMessage.trim();
    if (!message || !sessionId || isLoading) return;

    setError('');
    setDraft('');
    setActiveTab('chat');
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

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await sendMessageText(draft);
  };

  const submitOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
      return;
    }
    event.currentTarget.form?.requestSubmit();
  };

  const openWidgetOnTab = (tab: 'chat' | 'faq') => {
    setActiveTab(tab);
    setIsOpen(true);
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
              <div className="cs-chat-mascot-avatar">
                <Image
                  src="/icon-logo-H.png"
                  alt="Maskot Haiya Haliyora"
                  width={42}
                  height={42}
                />
              </div>
              <div>
                <div className="cs-chat-title-row">
                  <span className="cs-chat-status" aria-hidden="true" />
                  <h2 id={`${panelId}-title`}>Asisten Haliyora · Haiya</h2>
                </div>
                <p>CS Chat &amp; FAQ Program Belajar HEC</p>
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

          <div className="cs-chat-tabs" role="tablist" aria-label="Mode bantuan">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'chat'}
              className={`cs-chat-tab${activeTab === 'chat' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              <MessageCircle size={15} aria-hidden="true" />
              Chat CS
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'faq'}
              className={`cs-chat-tab${activeTab === 'faq' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('faq')}
            >
              <CircleHelp size={15} aria-hidden="true" />
              FAQ Cepat
            </button>
          </div>

          {activeTab === 'chat' ? (
            <>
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
                    placeholder="Contoh: program untuk remaja atau promo HEC"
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
                  <div className="cs-chat-error-box" role="alert">
                    <p className="cs-chat-error">{error}</p>
                    <a
                      className="cs-chat-whatsapp"
                      href={whatsappUrl(
                        'Halo Haiya, saya ingin bertanya tentang program Haliyora.',
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Tanya via WhatsApp Admin
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </div>
                )}
              </form>
            </>
          ) : (
            <div className="cs-chat-faq-body">
              <p className="cs-chat-faq-intro">
                Jawaban cepat seputar Dashboard, Journey Lab, dan program belajar HEC:
              </p>
              <div className="cs-chat-faq-list">
                {quickFaqItems.map((item) => (
                  <details className="cs-chat-faq-item" key={item.id}>
                    <summary>{item.question}</summary>
                    <p>{item.answer}</p>
                    <button
                      type="button"
                      className="cs-chat-faq-ask"
                      onClick={() => void sendMessageText(item.question)}
                    >
                      Tanyakan detail ke Haiya
                    </button>
                  </details>
                ))}
              </div>
              <div className="cs-chat-faq-footer">
                <Link
                  href="/dashboard/account/faq"
                  className="cs-chat-faq-link"
                  onClick={() => setIsOpen(false)}
                >
                  Buka halaman FAQ lengkap
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </section>
      )}

      {!isOpen && showBubble && (
        <div className="cs-chat-bubble" role="region" aria-label="Sapaan Haiya">
          <div className="cs-chat-bubble-copy">
            <strong>Hai! Butuh bantuan belajar?</strong>
            <span>Tanya Haiya atau cek FAQ cepat di sini.</span>
            <div className="cs-chat-bubble-actions">
              <button
                type="button"
                className="cs-chat-bubble-chip"
                onClick={() => openWidgetOnTab('chat')}
              >
                Chat CS
              </button>
              <button
                type="button"
                className="cs-chat-bubble-chip"
                onClick={() => openWidgetOnTab('faq')}
              >
                FAQ
              </button>
            </div>
          </div>
          <button
            type="button"
            className="cs-chat-bubble-close"
            onClick={dismissBubble}
            aria-label="Tutup gelembung sapaan"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      <button
        className="cs-chat-trigger cs-chat-trigger-mascot"
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="cs-chat-trigger-avatar">
          <Image
            src="/icon-logo-H.png"
            alt=""
            width={40}
            height={40}
            aria-hidden="true"
          />
        </span>
        <span className="cs-chat-trigger-text">
          {isOpen ? 'Tutup Haiya' : 'Tanya Haiya · FAQ'}
        </span>
      </button>
    </div>
  );
}
