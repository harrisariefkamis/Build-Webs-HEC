import argparse
import sys
from pathlib import Path
from typing import Any

from supabase import create_client

SERVICE_ROOT = Path(__file__).resolve().parents[1]
if str(SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(SERVICE_ROOT))

from app.config import settings
from app.db.supabase_client import get_embedding, retrieve_knowledge


def supabase_knowledge() -> list[dict[str, Any]]:
    return [
        {
            "category": "faq",
            "title": "Sapaan & Peran Admin CS Haliyora English Course (HEC)",
            "source_key": "faq:sapaan-admin-hec",
            "content": (
                "Halo, selamat datang di layanan Admin Haliyora English Course (HEC). "
                "Saya membantu informasi program/kelas, biaya yang tercantum, promo, pendaftaran, "
                "dan katalog produk HEC berdasarkan data resmi. Untuk detail yang belum tercantum, "
                "silakan konfirmasi ke admin resmi HEC melalui WhatsApp."
            ),
            "metadata": {"source": "BASE-KNOWLEDGE-Q&A.txt", "topic": "sapaan"},
        },
        {
            "category": "program",
            "title": "Program & Jenjang Haliyora English Course (HEC)",
            "source_key": "program:jenjang-dan-kursus",
            "content": (
                "Program HEC mencakup: (1) General English untuk anak (mulai usia 3 tahun) hingga "
                "dewasa, (2) persiapan ujian TOEFL/IELTS, (3) pelatihan profesional/korporat, "
                "(4) program intensif 3 bulan di Pare. Format belajar: online dan offline "
                "(ILT/Instructor-Led Training dan Self-Paced Learning)."
            ),
            "metadata": {"source": "BASE-KNOWLEDGE-Q&A.txt", "topic": "program"},
        },
        {
            "category": "program",
            "title": "Kelas Reguler Grup vs Kelas Privat 1-on-1",
            "source_key": "program:reguler-vs-privat",
            "content": (
                "Kelas Reguler Grup: belajar dalam kelompok, cocok untuk interaksi, biaya mulai "
                "dari Rp100.000. Kelas Privat 1-on-1: pendampingan personal, fokus ke kebutuhan "
                "peserta, jadwal fleksibel; tarif privat dikonfirmasi saat konsultasi dengan admin "
                "HEC (tidak tercantum nominal tetap di data ini)."
            ),
            "metadata": {"source": "BASE-KNOWLEDGE-Q&A.txt", "topic": "kelas", "base_price": 100000},
        },
        {
            "category": "faq",
            "title": "Biaya Kelas Reguler & Promo HEC52",
            "source_key": "faq:biaya-dan-promo-hec52",
            "content": (
                "Biaya kelas reguler grup HEC mulai dari Rp100.000. Promo HEC52: kode promo HEC52 "
                "dapat digunakan untuk potongan hingga 52% sesuai syarat dan ketentuan promo yang "
                "berlaku (detail syarat/paket berlaku dikonfirmasi ke admin resmi HEC). Untuk tarif "
                "privat/korporat/intensif atau jadwal batch, silakan konfirmasi ke admin resmi HEC "
                "karena tidak tercantum nominal/jadwal pasti di data ini."
            ),
            "metadata": {
                "source": "BASE-KNOWLEDGE-Q&A.txt",
                "topic": "harga-promo",
                "promo_code": "HEC52",
                "base_price": 100000,
            },
        },
        {
            "category": "pendaftaran",
            "title": "Alur Konsultasi & Pendaftaran HEC",
            "source_key": "pendaftaran:konsultasi-admin",
            "content": (
                "Alur pendaftaran HEC: (1) Konsultasi awal melalui admin resmi/WhatsApp HEC "
                "(atau asisten Haiya) untuk memetakan level dan tujuan belajar, (2) Pilih jalur "
                "program/kelas yang sesuai, (3) Konfirmasi paket/biaya/jadwal dan promo yang berlaku, "
                "(4) Selesaikan registrasi bersama admin HEC."
            ),
            "metadata": {"source": "BASE-KNOWLEDGE-Q&A.txt", "topic": "pendaftaran"},
        },
        {
            "category": "produk",
            "title": "Katalog Produk & Merchandise HEC",
            "source_key": "produk:katalog-merchandise",
            "content": (
                "Katalog produk resmi HEC tersedia di /produk-hec/katalog. Kategori produk: T-Shirt, "
                "Hoodie, Jacket Hoodie, Tumbler, Notebook Diary, Topi, Mug, dan Tote Bag. Untuk "
                "konfirmasi stok, ukuran, warna, harga final, dan pemesanan, silakan hubungi admin "
                "resmi HEC melalui WhatsApp."
            ),
            "metadata": {"source": "supabase-products.sql", "topic": "produk", "route": "/produk-hec/katalog"},
        },
    ]


def collect_knowledge() -> list[dict[str, Any]]:
    return supabase_knowledge()


def seed() -> int:
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.")

    client = create_client(settings.supabase_url, settings.supabase_service_role_key)
    entries = collect_knowledge()
    records: list[dict[str, Any]] = []

    for index, entry in enumerate(entries, start=1):
        embedding = get_embedding(f"{entry['title']}\n{entry['content']}")
        if len(embedding) != 768:
            raise RuntimeError(f"Expected 768-dim embedding, got {len(embedding)}.")
        records.append({**entry, "embedding": embedding, "is_active": True})
        print(f"Embedded {index}/{len(entries)}: {entry['title']}")

    client.table("hec_knowledge_chunks").upsert(records, on_conflict="source_key").execute()
    return len(records)


def test_retrieval() -> None:
    queries = [
        ("Halo admin HEC", "faq"),
        ("Berapa biaya kelas reguler?", "faq"),
        ("Ada promo HEC52?", "faq"),
        ("Apa bedanya kelas reguler dan privat?", "program"),
        ("Bagaimana cara daftar?", "pendaftaran"),
        ("Ada produk hoodie atau tote bag?", "produk"),
    ]
    for query, category in queries:
        print(f"\nQuery: {query} [{category}]")
        docs = retrieve_knowledge(query, category=category, match_count=3, match_threshold=0.2)
        for doc in docs:
            print(f"  - {doc['title']} (similarity={float(doc['similarity']):.3f})")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--test-only", action="store_true")
    args = parser.parse_args()

    if not args.test_only:
        total = seed()
        print(f"\nUpserted {total} knowledge chunks.")
    test_retrieval()
