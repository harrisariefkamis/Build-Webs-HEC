import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import styles from "@/app/components/auth/auth-webs-hec-authentication.module.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className={styles.page}>
      <Link className={styles.backLink} href="/">
        <ArrowLeft size={16} aria-hidden="true" />
        Kembali ke Beranda
      </Link>
      {children}
    </main>
  );
}
