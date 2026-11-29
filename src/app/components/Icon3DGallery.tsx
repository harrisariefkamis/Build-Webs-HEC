import { Icon3D } from "./Icon3D";
import type { Icon3DName } from "./Icon3D";
import styles from "./Icon3D.module.css";

type GalleryItem = { name: Icon3DName; title: string; text: string };

/** Sesuaikan teks dengan program asli HEC di `src/data/site-content.ts`. */
const ITEMS: GalleryItem[] = [
  { name: "book", title: "General English", text: "Fondasi grammar, vocabulary, dan percakapan harian." },
  { name: "chat", title: "Speaking Club", text: "Latihan berbicara percaya diri bersama pengajar." },
  { name: "globe", title: "Kelas online", text: "Belajar dari mana saja lewat kelas daring langsung." },
  { name: "pin", title: "Kelas offline", text: "Belajar tatap muka di cabang terdekat." },
  { name: "cap", title: "Persiapan ujian", text: "Strategi dan latihan soal untuk tes bahasa Inggris." },
  { name: "trophy", title: "Sertifikat", text: "Rayakan setiap pencapaian belajar Anda." },
];

export default function Icon3DGallery() {
  return (
    <section className={styles.gallery} aria-label="Ikon program Haliyora English Course">
      {ITEMS.map(({ name, title, text }) => (
        <article key={name} className={styles.tile}>
          <Icon3D name={name} size={112} animated />
          <h3 className={styles.tileTitle}>{title}</h3>
          <p className={styles.tileText}>{text}</p>
        </article>
      ))}
    </section>
  );
}
