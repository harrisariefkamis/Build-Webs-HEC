'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  Check,
  Copy,
  Sparkles,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { whatsappUrl } from '@/data/site-content';
import styles from './promo-popup.module.css';

const DISMISSED_KEY = 'hec-promo-dismissed';
const CLAIMED_KEY = 'hec-promo-claimed';
const PROMO_CODE = 'HEC52';
const OPEN_EVENT = 'hec-open-promo';
const REVEAL_DELAY_MS = 5000;
const REVEAL_SCROLL_RATIO = 0.45;

type Phase = 'form' | 'success';

const benefits = [
  'Materi terstruktur sesuai level: Basic, Speaking, Grammar, TOEFL/IELTS.',
  'Sesi belajar interaktif dengan pendampingan mentor HEC.',
  'Bonus sesi konsultasi & potongan biaya pendaftaran.',
];

function hasStoredFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function storeFlag(key: string) {
  try {
    window.localStorage.setItem(key, '1');
  } catch {
    // Ignore storage errors
  }
}

export default function PromoPopup() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>('form');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const closePopup = useCallback((remember = true) => {
    if (remember) storeFlag(DISMISSED_KEY);
    setOpen(false);
  }, []);

  useEffect(() => {
    if (hasStoredFlag(DISMISSED_KEY) || hasStoredFlag(CLAIMED_KEY)) return undefined;

    let shown = false;
    const reveal = () => {
      if (shown) return;
      shown = true;
      setOpen(true);
    };

    const timer = window.setTimeout(reveal, REVEAL_DELAY_MS);
    const onScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 0 && window.scrollY / scrollable >= REVEAL_SCROLL_RATIO) {
        reveal();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const openManually = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, openManually);
    return () => window.removeEventListener(OPEN_EVENT, openManually);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    queueMicrotask(() => closeButtonRef.current?.focus());

    const trapFocus = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePopup();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', trapFocus);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', trapFocus);
      lastFocusedRef.current?.focus?.();
    };
  }, [open, closePopup]);

  const handleClaim = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = name.trim();
    const normalizedContact = contact.trim();
    const contactIsEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedContact);
    const contactIsPhone = /^\+?\d{8,15}$/.test(
      normalizedContact.replace(/[\s().-]/g, ''),
    );

    if (normalizedName.length < 2) {
      setError('Masukkan nama kamu dulu ya (minimal 2 karakter).');
      return;
    }
    if (!contactIsEmail && !contactIsPhone) {
      setError('Masukkan email atau nomor WhatsApp yang valid.');
      return;
    }

    setError('');
    storeFlag(CLAIMED_KEY);
    setPhase('success');
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopyStatus('Kode promo berhasil disalin.');
    } catch {
      setCopyStatus(`Gunakan kode ${PROMO_CODE} secara manual.`);
    }
  };

  if (!open) return null;

  return (
    <div
      className={styles.backdrop}
      onClick={(event) => {
        if (event.target === event.currentTarget) closePopup();
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className={styles.close}
          aria-label="Tutup promo"
          onClick={() => closePopup()}
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className={styles.visual}>
          <span className={styles.visualGlow} aria-hidden="true" />
          <span className={styles.visualBadge}>
            <Sparkles size={14} aria-hidden="true" /> PROMO BATCH TERBARU
          </span>
          <div className={styles.mascotWrap}>
            <Image
              src="/icon-logo-H.png"
              alt="Maskot Haiya Haliyora English Course"
              width={130}
              height={130}
              priority
              className={styles.mascot}
            />
            <span className={styles.discountSticker}>
              <BadgePercent size={16} aria-hidden="true" /> 30%
            </span>
          </div>
          <p className={styles.visualNote}>GRATIS PLACEMENT TEST</p>
        </div>

        <div className={styles.content}>
          {phase === 'form' ? (
            <>
              <h2 id={titleId} className={styles.headline}>
                Mulai dari 100rb, berani ngomong bahasa Inggris dari nol
              </h2>
              <p id={descriptionId} className={styles.subheadline}>
                Kelas interaktif dengan mentor HEC untuk semua level. Klaim promo
                batch ini sebelum kuota habis.
              </p>

              <ul className={styles.benefits}>
                {benefits.map((benefit) => (
                  <li key={benefit}>
                    <Check size={15} aria-hidden="true" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <p className={styles.urgency}>
                <span className={styles.urgencyDot} aria-hidden="true" />
                Kuota batch terbatas · berlaku hingga akhir periode pendaftaran
              </p>

              <form className={styles.form} onSubmit={handleClaim} noValidate>
                <div className={styles.field}>
                  <label htmlFor="promo-name">Nama kamu</label>
                  <input
                    id="promo-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Nama lengkap"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="promo-contact">Email atau No. WhatsApp</label>
                  <input
                    id="promo-contact"
                    name="contact"
                    type="text"
                    autoComplete="email"
                    placeholder="nama@email.com atau 08xxxxxxxxxx"
                    value={contact}
                    onChange={(event) => setContact(event.target.value)}
                  />
                </div>
                {error ? (
                  <p className={styles.error} role="alert">
                    {error}
                  </p>
                ) : null}
                <button type="submit" className={styles.submit}>
                  Klaim Promo Sekarang
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </form>

              <div className={styles.secondaryRow}>
                <Link
                  href="/program/class-reguler"
                  className={styles.secondaryLink}
                  onClick={() => closePopup()}
                >
                  Lihat Detail Kelas Dulu
                </Link>
                <button
                  type="button"
                  className={styles.tertiaryButton}
                  onClick={() => closePopup()}
                >
                  Nanti saja
                </button>
              </div>

              <div className={styles.voucherRow}>
                <span className={styles.voucherLabel}>Kode promo langsung:</span>
                <code className={styles.voucherCode}>{PROMO_CODE}</code>
                <button
                  type="button"
                  className={styles.copyButton}
                  onClick={() => void copyCode()}
                >
                  {copyStatus.startsWith('Kode') ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Copy size={14} aria-hidden="true" />
                  )}
                  {copyStatus.startsWith('Kode') ? 'Tersalin' : 'Salin Kode'}
                </button>
              </div>
              <p className={styles.copyStatus} aria-live="polite">
                {copyStatus}
              </p>
            </>
          ) : (
            <div className={styles.success}>
              <span className={styles.successIcon}>
                <Check size={26} aria-hidden="true" />
              </span>
              <h2 id={titleId} className={styles.headline}>
                Yeay, promo kamu tercatat!
              </h2>
              <p id={descriptionId} className={styles.subheadline}>
                Tim HEC akan menghubungi kamu. Simpan kode promo di bawah untuk
                digunakan saat pendaftaran.
              </p>

              <div className={styles.successCode}>
                <span>Kode promo kamu</span>
                <strong>{PROMO_CODE}</strong>
                <button
                  type="button"
                  className={styles.copyButton}
                  onClick={() => void copyCode()}
                >
                  {copyStatus.startsWith('Kode') ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Copy size={14} aria-hidden="true" />
                  )}
                  {copyStatus.startsWith('Kode') ? 'Tersalin' : 'Salin Kode'}
                </button>
              </div>

              <div className={styles.successActions}>
                <Link
                  href="/register"
                  className={styles.submit}
                  onClick={() => closePopup()}
                >
                  Daftar Kelas dengan Promo
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <a
                  href={whatsappUrl(
                    `Halo Haliyora, saya ingin klaim promo ${PROMO_CODE} untuk pendaftaran kelas.`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.secondaryLink}
                >
                  Klaim via WhatsApp
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>

              <button
                type="button"
                className={styles.tertiaryButton}
                onClick={() => closePopup()}
              >
                Tutup
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
