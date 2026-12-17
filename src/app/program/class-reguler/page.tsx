import type { Metadata } from 'next';
import ProgramSubpage from '@/app/components/program/program-subpage';
import SiteHeader from '@/app/components/layout/site-header';
import SiteFooter from '@/app/components/layout/site-footer';
import { programs } from '@/data/site-content';

export const metadata: Metadata = {
  title: 'Class Reguler | Program Haliyora English Course',
  description:
    'Lihat pilihan kelas reguler dan persiapan ujian Haliyora English Course.',
};

const regularPrograms = programs.filter(
  (program) => program.category !== 'private',
);

export default function RegularClassPage() {
  return (
    <>
      <SiteHeader />
      <ProgramSubpage
        title="Class Reguler"
        description="Pilih program General English atau persiapan ujian sesuai usia, level, dan tujuan belajar. Tanyakan jadwal serta ketersediaan kelas kepada tim Haliyora."
        programs={regularPrograms}
      />
      <SiteFooter anchorPrefix="/" />
    </>
  );
}
