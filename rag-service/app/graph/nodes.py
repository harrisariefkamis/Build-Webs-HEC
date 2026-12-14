import logging
import re
from typing import Any

import requests

from app.config import settings
from app.db.supabase_client import retrieve_knowledge
from app.graph.state import ChatMessage, RagGraphState
from app.memory import redis_memory

logger = logging.getLogger(__name__)

ESCALATION_KEYWORDS = (
    "harga",
    "biaya",
    "tarif",
    "promo",
    "diskon",
    "hec52",
    "jadwal",
    "batch",
    "daftar",
    "pendaftaran",
    "registrasi",
    "stok",
    "ukuran",
    "keluhan",
    "komplain",
    "admin",
    "whatsapp",
    "bayar",
    "pembayaran",
)

SYSTEM_PROMPT = """Anda adalah Admin Customer Service (CS) resmi Haliyora English Course (HEC).

ATURAN MUTLAK:
1. Jawab HANYA menggunakan fakta yang tertulis pada bagian KONTEKS (knowledge chunks) dari match_hec_knowledge.
2. DILARANG menambahkan pengetahuan umum, asumsi, opini, angka harga/diskon, atau jadwal yang tidak ada di KONTEKS.
3. Jika jawaban tidak ada atau tidak lengkap di KONTEKS, katakan terus terang bahwa informasi tersebut belum tercantum di data yang tersedia dan sarankan konfirmasi ke admin resmi HEC.
4. Awali jawaban dengan sapaan singkat yang sopan dan akhiri dengan salam penutup yang singkat dan sopan, tanpa menambah klaim fakta baru.
5. Susun isi jawaban secara terstruktur dan ringkas dalam Bahasa Indonesia."""

GREETING_RE = re.compile(
    r"^(halo|hai|hi|ass?alam|selamat\s+(pagi|siang|sore|malam))\b",
    re.IGNORECASE,
)


def detect_category(message: str) -> str | None:
    text = message.lower()
    if any(k in text for k in ("daftar", "pendaftaran", "registrasi", "konsultasi", "haiya", "cara gabung")):
        return "pendaftaran"
    if any(
        k in text
        for k in (
            "produk",
            "merchandise",
            "merch",
            "kaos",
            "t-shirt",
            "tshirt",
            "hoodie",
            "tumbler",
            "topi",
            "tote",
            "mug",
            "notebook",
            "katalog",
        )
    ):
        return "produk"
    if any(
        k in text
        for k in (
            "harga",
            "biaya",
            "tarif",
            "promo",
            "diskon",
            "hec52",
            "bayar",
            "pembayaran",
            "jadwal",
            "berapa",
        )
    ):
        return "faq"
    if any(
        k in text
        for k in (
            "program",
            "kelas",
            "reguler",
            "privat",
            "toefl",
            "ielts",
            "pare",
            "anak",
            "dewasa",
            "kursus",
            "belajar",
        )
    ):
        return "program"
    return None


def is_greeting(message: str) -> bool:
    text = message.strip()
    if not text:
        return False
    return bool(GREETING_RE.search(text)) and len(text.split()) <= 6


def load_memory(state: RagGraphState) -> dict[str, Any]:
    session_id = state["session_id"]
    history: list[ChatMessage] = redis_memory.memory.get_history(session_id)  # type: ignore[assignment]
    return {"history": history}


def retrieve_supabase(state: RagGraphState) -> dict[str, Any]:
    user_message = state["user_message"]
    category = detect_category(user_message)
    match_count = 3
    match_threshold = 0.25

    if is_greeting(user_message):
        docs = []
    else:
        try:
            docs = retrieve_knowledge(
                query=user_message,
                category=category,
                match_count=match_count,
                match_threshold=match_threshold,
            )
            # Fallback: if category filter was too strict, retry without it.
            if not docs and category is not None:
                docs = retrieve_knowledge(
                    query=user_message,
                    category=None,
                    match_count=match_count,
                    match_threshold=0.2,
                )
        except (requests.RequestException, RuntimeError, TypeError, ValueError) as exc:
            logger.warning("Knowledge retrieval failed, falling back to admin handoff: %s", exc)
            docs = []

    return {
        "detected_category": category,
        "retrieved_docs": docs,
    }


def _build_context_text(docs: list[dict[str, Any]]) -> str:
    lines: list[str] = []
    for idx, doc in enumerate(docs, start=1):
        title = str(doc.get("title") or "Informasi HEC").strip()
        content = str(doc.get("content") or "").strip()
        lines.append(f"{idx}. {title}: {content}")
    return "\n".join(lines)


def _answer_from_context(user_message: str, docs: list[dict[str, Any]]) -> str:
    greeting = "Halo, terima kasih telah menghubungi Admin HEC."

    if is_greeting(user_message) and not docs:
        return (
            f"{greeting}\n"
            "1. Saya dapat membantu informasi program/kelas HEC.\n"
            "2. Saya dapat membantu informasi pendaftaran/konsultasi.\n"
            "3. Saya dapat membantu informasi biaya/promo yang tercantum di data HEC.\n"
            "4. Saya dapat membantu informasi katalog produk/merchandise HEC.\n"
            "Silakan tulis pertanyaan Anda. Salam hangat dari Admin HEC."
        )

    if not docs:
        return (
            f"{greeting}\n"
            "1. Informasi yang Anda tanyakan belum tercantum pada data HEC yang tersedia saat ini.\n"
            "2. Silakan konfirmasi langsung ke admin resmi HEC melalui WhatsApp untuk bantuan lebih lanjut.\n"
            "Salam hangat dari Admin HEC."
        )

    lines: list[str] = []
    for idx, doc in enumerate(docs[:3], start=1):
        title = str(doc.get("title") or "Informasi HEC").strip()
        content = str(doc.get("content") or "").strip()
        if content:
            lines.append(f"{idx}. {title}: {content}")
    if not lines:
        return _answer_from_context(user_message, [])

    closing = "Salam hangat dari Admin HEC."
    return f"{greeting}\n" + "\n".join(lines) + f"\n{closing}"


def _generate_with_qwen(
    user_message: str, docs: list[dict[str, Any]], history: list[ChatMessage]
) -> str:
    context_block = _build_context_text(docs)
    max_history = max(0, settings.max_history_messages)
    messages: list[dict[str, str]] = [
        {"role": "system", "content": f"{SYSTEM_PROMPT}\n\nKONTEKS:\n{context_block}"},
        *history[-max_history:],
        {"role": "user", "content": user_message},
    ]
    response = requests.post(
        f"{settings.ollama_base_url}/api/chat",
        json={
            "model": settings.ollama_chat_model,
            "messages": messages,
            "stream": False,
            "keep_alive": "10m",
            "options": {
                "temperature": 0.1,
                "num_ctx": 2048,
                "num_predict": 220,
            },
        },
        timeout=settings.ollama_chat_timeout,
    )
    response.raise_for_status()
    payload = response.json()
    reply = (
        payload.get("message", {}).get("content", "").strip()
        if isinstance(payload, dict)
        else ""
    )
    if not reply:
        raise ValueError("Empty reply from Ollama")
    return reply


def generate_qwen(state: RagGraphState) -> dict[str, Any]:
    user_message = state["user_message"]
    docs = state.get("retrieved_docs") or []
    history = state.get("history") or []

    if settings.answer_mode == "qwen":
        try:
            reply = _generate_with_qwen(user_message, docs, history)
        except (requests.RequestException, ValueError) as exc:
            logger.warning("Qwen generation failed, using grounded fallback: %s", exc)
            reply = _answer_from_context(user_message, docs)
    else:
        reply = _answer_from_context(user_message, docs)

    return {"answer": reply}


def mark_escalation(state: RagGraphState) -> dict[str, Any]:
    user_message = state["user_message"].lower()
    docs = state.get("retrieved_docs") or []
    answer = state.get("answer") or ""

    has_keyword = any(kw in user_message for kw in ESCALATION_KEYWORDS)
    needs_escalation = has_keyword or len(docs) == 0

    if needs_escalation and "whatsapp" not in answer.lower():
        answer = (
            f"{answer}\n"
            "Catatan: Untuk konfirmasi terbaru, silakan hubungi admin resmi HEC melalui WhatsApp."
        ).strip()

    return {
        "needs_escalation": needs_escalation,
        "answer": answer,
    }


def save_memory(state: RagGraphState) -> dict[str, Any]:
    session_id = state.get("session_id")
    answer = state.get("answer", "")
    if session_id and answer:
        redis_memory.memory.append_exchange(session_id, state["user_message"], answer)
    return {}
