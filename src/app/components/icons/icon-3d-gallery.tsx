import { Icon3D, type Icon3DName } from './icon-3d';

type GalleryTone = 'green' | 'orange' | 'pink' | 'lilac' | 'blue';

type GalleryItem = {
  name: Icon3DName;
  title: string;
  text: string;
  tone: GalleryTone;
};

const galleryItems: GalleryItem[] = [
  {
    name: 'book',
    title: 'General English',
    text: 'Fondasi grammar, vocabulary, dan percakapan harian.',
    tone: 'green',
  },
  {
    name: 'chat',
    title: 'Speaking Club',
    text: 'Latihan berbicara percaya diri bersama pengajar.',
    tone: 'pink',
  },
  {
    name: 'globe',
    title: 'Kelas online',
    text: 'Belajar dari mana saja lewat kelas daring langsung.',
    tone: 'blue',
  },
  {
    name: 'pin',
    title: 'Kelas offline',
    text: 'Belajar tatap muka di cabang terdekat.',
    tone: 'orange',
  },
  {
    name: 'cap',
    title: 'Persiapan ujian',
    text: 'Strategi dan latihan soal untuk tes bahasa Inggris.',
    tone: 'lilac',
  },
  {
    name: 'trophy',
    title: 'Sertifikat',
    text: 'Rayakan setiap pencapaian belajar Anda.',
    tone: 'green',
  },
];

export default function Icon3DGallery() {
  return (
    <section
      className="icon3d-gallery"
      aria-label="Ikon program Haliyora English Course"
    >
      {galleryItems.map(({ name, title, text, tone }) => (
        <article
          key={name}
          className={`icon3d-tile icon3d-tile-${tone}`}
        >
          <Icon3D name={name} size={112} animated />
          <h3 className="icon3d-title">{title}</h3>
          <p className="icon3d-text">{text}</p>
        </article>
      ))}
    </section>
  );
}
