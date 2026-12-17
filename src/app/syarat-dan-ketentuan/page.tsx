import type { Metadata } from "next";
import LegalDocument from "@/app/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan | Haliyora English Course",
  description:
    "Informasi syarat penggunaan layanan dan akun Haliyora English Course.",
};

export default function TermsAndConditionsPage() {
  return (
    <LegalDocument
      activeDocument="terms"
      title="Syarat & Ketentuan"
      summary="Ketentuan umum penggunaan situs, akun, dan layanan belajar Haliyora English Course."
    >
      <section>
        <h2>1. Penggunaan layanan</h2>
        <p>
          Dengan membuat akun atau menggunakan situs HEC, Anda menyatakan
          bahwa informasi yang diberikan akurat dan menggunakan layanan sesuai
          ketentuan ini serta hukum yang berlaku. Ketentuan program, jadwal,
          biaya, dan fasilitas kelas mengikuti informasi yang disampaikan HEC
          untuk program terkait.
        </p>
      </section>

      <section>
        <h2>2. Akun dan keamanan</h2>
        <p>
          Anda bertanggung jawab menjaga keamanan akses akun dan memberi tahu
          HEC bila mengetahui penggunaan yang tidak sah. Jangan membagikan
          kata sandi atau tautan pemulihan kepada orang lain. HEC dapat meminta
          klarifikasi jika menemukan informasi akun yang tidak sesuai.
        </p>
      </section>

      <section>
        <h2>3. Pendaftaran dan komunikasi</h2>
        <p>
          Data pendaftaran digunakan untuk mengelola akun dan menindaklanjuti
          minat atau keikutsertaan Anda dalam program HEC. Pesan konfirmasi,
          pemulihan akun, serta pemberitahuan keamanan dapat dikirim ke alamat
          email yang terdaftar. Persetujuan dokumen ini dicatat saat
          pendaftaran.
        </p>
      </section>

      <section>
        <h2>4. Anak dan wali</h2>
        <p>
          Untuk peserta yang belum cukup umur, pendaftaran dan komunikasi
          sebaiknya dilakukan atau disetujui oleh orang tua maupun wali yang
          sah. Orang tua atau wali bertanggung jawab atas kebenaran data yang
          diberikan untuk peserta.
        </p>
      </section>

      <section>
        <h2>5. Layanan pihak ketiga</h2>
        <p>
          Masuk menggunakan Google, Facebook, atau GitHub tunduk pula pada
          ketentuan dan kebijakan penyedia tersebut. Ketersediaan layanan
          autentikasi, email, dan situs dapat bergantung pada penyedia
          infrastruktur pihak ketiga.
        </p>
      </section>

      <section>
        <h2>6. Perubahan dan pertanyaan</h2>
        <p>
          HEC dapat memperbarui informasi layanan dan dokumen ini. Perubahan
          akan ditampilkan di halaman ini. Untuk pertanyaan mengenai akun atau
          ketentuan layanan, hubungi HEC melalui kontak yang tercantum di
          bagian bawah halaman.
        </p>
      </section>
    </LegalDocument>
  );
}
