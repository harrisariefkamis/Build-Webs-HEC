import type { Metadata } from 'next';
import ProgramSubpage from '@/app/components/program/program-subpage';
import SiteHeader from '@/app/components/layout/site-header';
import SiteFooter from '@/app/components/layout/site-footer';
import { programs } from '@/data/site-content';

export const metadata: Metadata = {
  title: 'Class Privat | Program Haliyora English Course',
  description:
    'Lihat pilihan kelas privat, pelatihan korporat, dan program khusus HEC.',
};

const privatePrograms = programs.filter(
  (program) => program.category === 'private',
);

export default function PrivateClassPage() {
  return (
    <>
      <SiteHeader />
      <ProgramSubpage
        title="Class Privat"
        description="Program privat dan pelatihan untuk kebutuhan personal maupun tim. Materi, jadwal, dan ketersediaan dapat dikonsultasikan terlebih dahulu."
        programs={privatePrograms}
      />
      <SiteFooter anchorPrefix="/" />
    </>
  );
}
