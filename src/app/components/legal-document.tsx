import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./legal-document.module.css";

type LegalDocumentProps = {
  title: string;
  summary: string;
  activeDocument: "terms" | "privacy";
  children: ReactNode;
};

export default function LegalDocument({
  title,
  summary,
  activeDocument,
  children,
}: LegalDocumentProps) {
  return (
    <main className={styles.page}>
      <article className={styles.shell}>
        <nav className={styles.topbar} aria-label="Navigasi dokumen">
          <Link className={styles.backLink} href="/">
            ← Kembali ke HEC
          </Link>
          <Link className={styles.loginLink} href="/login">
            Masuk
          </Link>
        </nav>

        <div className={styles.card}>
          <header>
            <p className={styles.eyebrow}>Informasi legal HEC</p>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.summary}>{summary}</p>
            <p className={styles.draftNote}>
              Informasi ini perlu ditinjau oleh pengelola HEC sebelum
              dipublikasikan sebagai dokumen resmi.
            </p>
          </header>

          <nav className={styles.documentNav} aria-label="Dokumen legal">
            <Link
              aria-current={activeDocument === "terms" ? "page" : undefined}
              className={styles.documentLink}
              href="/syarat-dan-ketentuan"
            >
              Syarat &amp; Ketentuan
            </Link>
            <Link
              aria-current={activeDocument === "privacy" ? "page" : undefined}
              className={styles.documentLink}
              href="/kebijakan-privasi"
            >
              Kebijakan Privasi
            </Link>
          </nav>

          <div className={styles.content}>{children}</div>

          <footer className={styles.footer}>
            <p>
              Ada pertanyaan tentang dokumen ini? Hubungi HEC melalui{" "}
              <a href="mailto:haliyora@gmail.com">haliyora@gmail.com</a> atau{" "}
              <a href="https://api.whatsapp.com/send?phone=6282137209780">
                WhatsApp HEC
              </a>
              .
            </p>
            <Link className={styles.backLink} href="/register">
              Kembali ke pendaftaran
            </Link>
          </footer>
        </div>
      </article>
    </main>
  );
}
