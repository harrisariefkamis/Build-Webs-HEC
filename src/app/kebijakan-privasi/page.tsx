import type { Metadata } from "next";
import LegalDocument from "@/app/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | Haliyora English Course",
  description:
    "Informasi tentang data yang diproses saat menggunakan layanan Haliyora English Course.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument
      activeDocument="privacy"
      title="Kebijakan Privasi"
      summary="Penjelasan ringkas mengenai data akun, tujuan pemrosesan, dan pilihan Anda saat menggunakan layanan HEC."
    >
      <section>
        <h2>1. Data yang dapat diproses</h2>
        <ul>
          <li>
            Data pendaftaran seperti nama, alamat email, nomor WhatsApp,
            domisili, serta catatan persetujuan.
          </li>
          <li>
            Data autentikasi yang dikelola Supabase Auth, termasuk identitas
            provider jika Anda memilih masuk dengan Google, Facebook, atau
            GitHub. HEC tidak menerima kata sandi akun sosial Anda.
          </li>
          <li>
            Informasi teknis yang diperlukan untuk menjalankan situs dan
            menjaga sesi akun, termasuk cookie sesi dan catatan waktu
            pemberitahuan login untuk mencegah penyalahgunaan. Informasi ini
            dapat diproses oleh penyedia infrastruktur terkait.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Tujuan penggunaan data</h2>
        <p>
          Data digunakan untuk membuat dan mengamankan akun, menindaklanjuti
          pendaftaran atau layanan belajar, mengirim email konfirmasi maupun
          pemulihan, serta mengirim pemberitahuan keamanan saat akun berhasil
          digunakan untuk masuk. Email pemberitahuan login dikirim hanya ke
          alamat akun terverifikasi.
        </p>
      </section>

      <section>
        <h2>3. Penyimpanan dan pihak ketiga</h2>
        <p>
          Informasi akun autentikasi dan profil disimpan melalui layanan
          Supabase yang digunakan HEC. Email konfirmasi, reset kata sandi, dan
          pemberitahuan login diproses melalui layanan email yang
          dikonfigurasi. Login sosial juga melibatkan provider yang Anda pilih.
          Masing-masing penyedia memiliki kebijakan privasinya sendiri.
        </p>
      </section>

      <section>
        <h2>4. Keamanan dan masa penyimpanan</h2>
        <p>
          HEC menerapkan pembatasan akses akun dan perlindungan sesi yang sesuai
          dengan fitur aplikasi. Data disimpan selama diperlukan untuk
          menyediakan layanan, menjaga keamanan, atau memenuhi kewajiban yang
          berlaku. Tidak ada sistem yang dapat menjamin keamanan mutlak.
        </p>
      </section>

      <section>
        <h2>5. Pilihan dan permintaan Anda</h2>
        <p>
          Anda dapat meminta koreksi atau penghapusan data akun dengan
          menghubungi HEC. Permintaan akan ditinjau untuk memverifikasi
          kepemilikan akun dan mempertimbangkan kewajiban penyimpanan yang
          berlaku. Anda dapat mengatur ulang kata sandi melalui email; untuk
          akun sosial, pengelolaan kata sandi dilakukan melalui provider
          terkait.
        </p>
      </section>

      <section>
        <h2>6. Perubahan kebijakan</h2>
        <p>
          Kebijakan ini dapat diperbarui mengikuti perubahan layanan atau
          kewajiban yang berlaku. Versi terbaru akan tersedia di halaman ini.
          Untuk pertanyaan atau permintaan terkait data pribadi, hubungi{" "}
          <a href="mailto:haliyora@gmail.com">haliyora@gmail.com</a>.
        </p>
      </section>
    </LegalDocument>
  );
}
