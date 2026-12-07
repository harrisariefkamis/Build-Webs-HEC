import html
import re
import sys
import unicodedata
from pathlib import Path
from typing import Any

from supabase import create_client

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "rag-service"))

from app.config import settings  # noqa: E402
from app.db.supabase_client import get_embedding, retrieve_knowledge  # noqa: E402


def extract_array_objects(source_path: Path, variable_name: str) -> list[str]:
    source = source_path.read_text(encoding="utf-8")
    declaration = re.search(
        rf"\bconst\s+{re.escape(variable_name)}\b", source
    )
    if not declaration:
        raise ValueError(f"Could not find {variable_name} in {source_path}.")

    equals = source.find("=", declaration.end())
    array_start = source.find("[", equals)
    if equals < 0 or array_start < 0:
        raise ValueError(f"Could not find the {variable_name} array.")

    objects: list[str] = []
    quote: str | None = None
    escaped = False
    bracket_depth = 1
    brace_depth = 0
    object_start: int | None = None

    for index in range(array_start + 1, len(source)):
        character = source[index]
        if quote:
            if escaped:
                escaped = False
            elif character == "\\":
                escaped = True
            elif character == quote:
                quote = None
            continue

        if character in {"'", '"', "`"}:
            quote = character
        elif character == "{":
            if brace_depth == 0 and bracket_depth == 1:
                object_start = index
            brace_depth += 1
        elif character == "}":
            brace_depth -= 1
            if brace_depth == 0 and object_start is not None:
                objects.append(source[object_start : index + 1])
                object_start = None
        elif character == "[":
            bracket_depth += 1
        elif character == "]":
            bracket_depth -= 1
            if bracket_depth == 0:
                return objects

    raise ValueError(f"Unclosed array for {variable_name}.")


def string_field(object_source: str, field: str) -> str | None:
    match = re.search(
        rf"\b{re.escape(field)}\s*:\s*(['\"])((?:\\.|(?!\1).)*)\1",
        object_source,
        re.DOTALL,
    )
    if not match:
        return None
    return (
        match.group(2)
        .replace("\\'", "'")
        .replace('\\"', '"')
        .replace("\\\\", "\\")
    )


def jsx_field(object_source: str, field: str) -> str:
    match = re.search(
        rf"\b{re.escape(field)}\s*:\s*\(",
        object_source,
        flags=re.DOTALL,
    )
    if not match:
        return ""

    start = match.end()
    quote: str | None = None
    escaped = False
    paren_depth = 1
    end: int | None = None

    for index in range(start, len(object_source)):
        character = object_source[index]
        if quote:
            if escaped:
                escaped = False
            elif character == "\\":
                escaped = True
            elif character == quote:
                quote = None
            continue

        if character in {"'", '"', "`"}:
            quote = character
        elif character == "(":
            paren_depth += 1
        elif character == ")":
            paren_depth -= 1
            if paren_depth == 0:
                end = index
                break

    if end is None:
        return ""
    return plain_jsx_text(object_source[start:end])


def plain_jsx_text(value: str) -> str:
    text = re.sub(r"<[^>]*>", " ", value)
    text = re.sub(r"\{[^{}]*\}", " ", text)
    return " ".join(html.unescape(text).split())


def make_source_key(category: str, value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value).encode("ascii", "ignore")
    slug = re.sub(r"[^a-z0-9]+", "-", normalized.decode("ascii").lower()).strip("-")
    return f"{category}:{slug}"


def collect_knowledge() -> list[dict[str, Any]]:
    content_path = ROOT / "src" / "data" / "site-content.ts"
    products_path = ROOT / "src" / "data" / "produk-hec.ts"
    types_path = ROOT / "src" / "types" / "produk-hec.ts"
    faq_path = ROOT / "src" / "app" / "components" / "faq-section.tsx"

    program_objects = extract_array_objects(content_path, "programs")
    product_objects = extract_array_objects(products_path, "previewProductEntries")
    category_objects = extract_array_objects(types_path, "productCategories")
    faq_objects = extract_array_objects(faq_path, "questions")

    categories = {
        string_field(item, "id"): string_field(item, "name")
        for item in category_objects
    }
    entries: list[dict[str, Any]] = []

    for item in program_objects:
        name = string_field(item, "name")
        if not name:
            continue
        fields = {
            field: string_field(item, field)
            for field in ("audience", "format", "description", "outcome")
        }
        details = [
            f"{label}: {value}"
            for label, value in (
                ("Peserta", fields["audience"]),
                ("Format", fields["format"]),
                ("Deskripsi", fields["description"]),
                ("Informasi hasil pada konten website", fields["outcome"]),
            )
            if value
        ]
        entries.append(
            {
                "category": "program",
                "title": f"Program HEC: {name}",
                "source_key": make_source_key("program", name),
                "content": (
                    f"{name}. {' '.join(details)} "
                    "Jadwal, biaya, dan ketersediaan kelas harus dikonfirmasi "
                    "langsung kepada admin HEC."
                ),
                "metadata": {"source": "src/data/site-content.ts"},
            }
        )

    for item in faq_objects:
        question = string_field(item, "question")
        answer = jsx_field(item, "answer")
        if question and answer:
            entries.append(
                {
                    "category": "faq",
                    "title": question,
                    "source_key": make_source_key("faq", question),
                    "content": answer,
                    "metadata": {"source": "src/app/components/faq-section.tsx"},
                }
            )

    for item in product_objects:
        product_id = string_field(item, "id")
        name = string_field(item, "name")
        if not product_id or not name:
            continue
        category_id = string_field(item, "categoryId")
        category_name = categories.get(category_id, "Produk HEC")
        description = string_field(item, "description")
        image = string_field(item, "image")
        content = (
            f"{name}, kategori {category_name}."
            + (f" Deskripsi: {description}." if description else "")
            + (
                f" Gambar preview tersedia di {image}."
                if image
                else ""
            )
            + " Harga, stok, varian, dan ketersediaan produk tidak tercantum "
            "di data preview; konfirmasikan kepada admin HEC sebelum memesan."
        )
        entries.append(
            {
                "category": "produk",
                "title": name,
                "source_key": make_source_key("produk", product_id),
                "content": content,
                "metadata": {
                    "source": "src/data/produk-hec.ts",
                    "product_id": product_id,
                    "category_id": category_id,
                    "image": image,
                },
            }
        )

    registration_content = (
        "Chat ini tidak melakukan pendaftaran kelas secara langsung. Untuk "
        "menanyakan prosedur pendaftaran, biaya, jadwal, dan ketersediaan kelas "
        "terbaru, hubungi admin Haliyora English Course melalui WhatsApp. "
        "Pendaftaran belum dianggap berhasil sampai dikonfirmasi oleh admin."
    )
    entries.append(
        {
            "category": "pendaftaran",
            "title": "Informasi konsultasi pendaftaran kelas",
            "source_key": "pendaftaran:konsultasi-admin",
            "content": registration_content,
            "metadata": {"source": "HEC customer-service policy"},
        }
    )
    return entries


def seed() -> int:
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError(
            "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in rag-service/.env."
        )

    client = create_client(
        settings.supabase_url, settings.supabase_service_role_key
    )
    entries = collect_knowledge()
    for index, entry in enumerate(entries, start=1):
        record = {
            **entry,
            "embedding": get_embedding(entry["content"]),
            "is_active": True,
        }
        client.table("hec_knowledge_chunks").upsert(
            record, on_conflict="source_key"
        ).execute()
        print(f"Seeded {index}/{len(entries)}: {entry['title']}")
    return len(entries)


def test_retrieval() -> None:
    queries = [
        ("Program bahasa Inggris untuk anak", "program"),
        ("Bagaimana cara konsultasi untuk daftar kelas?", "pendaftaran"),
        ("Harga dan stok merchandise HEC", "produk"),
    ]
    for query, category in queries:
        print(f"\nQuery: {query}")
        documents = retrieve_knowledge(
            query,
            category=category,
            match_count=4,
            match_threshold=0.25,
        )
        if not documents:
            print("  Tidak ada knowledge chunk yang cocok.")
            continue
        for document in documents:
            print(
                "  "
                f"[{document['category']}] {document['title']} "
                f"(similarity={float(document['similarity']):.3f})"
            )


if __name__ == "__main__":
    count = seed()
    print(f"\nSelesai upsert {count} knowledge chunks.")
    test_retrieval()
