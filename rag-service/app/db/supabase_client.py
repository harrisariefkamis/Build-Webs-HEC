import math
from typing import Any

import requests
from supabase import create_client

from app.config import settings

EMBEDDING_DIMENSIONS = 768


def get_embedding(text: str) -> list[float]:
    if not text.strip():
        raise ValueError("Embedding text must not be empty.")

    response = requests.post(
        f"{settings.ollama_base_url}/api/embeddings",
        json={"model": settings.ollama_embed_model, "prompt": text},
        timeout=15,
    )
    response.raise_for_status()
    payload = response.json()
    embedding = payload.get("embedding") if isinstance(payload, dict) else None
    if (
        not isinstance(embedding, list)
        or len(embedding) != EMBEDDING_DIMENSIONS
        or not all(
            isinstance(value, (int, float))
            and not isinstance(value, bool)
            and math.isfinite(value)
            for value in embedding
        )
    ):
        raise ValueError(
            f"Ollama must return an embedding with {EMBEDDING_DIMENSIONS} dimensions."
        )
    return [float(value) for value in embedding]


def _get_supabase_client():
    if not settings.supabase_url:
        raise RuntimeError("Set SUPABASE_URL for the RAG service.")

    key = settings.supabase_service_role_key or settings.supabase_public_key
    if not key:
        raise RuntimeError(
            "Set SUPABASE_SERVICE_ROLE_KEY or SUPABASE_PUBLISHABLE_KEY "
            "for the RAG service."
        )
    return create_client(settings.supabase_url, key)


def retrieve_knowledge(
    query: str,
    category: str | None = None,
    match_count: int = 4,
    match_threshold: float = 0.25,
) -> list[dict[str, Any]]:
    allowed_categories = {"program", "faq", "pendaftaran", "produk"}
    if category is not None and category not in allowed_categories:
        raise ValueError("Unsupported knowledge category.")
    if not 1 <= match_count <= 20:
        raise ValueError("match_count must be between 1 and 20.")
    if not math.isfinite(match_threshold) or not 0 <= match_threshold <= 1:
        raise ValueError("match_threshold must be between 0 and 1.")

    supabase = _get_supabase_client()
    embedding = get_embedding(query)
    result = supabase.rpc(
        "match_hec_knowledge",
        {
            "query_embedding": embedding,
            "match_threshold": match_threshold,
            "match_count": match_count,
            "filter_category": category,
        },
    ).execute()
    if not isinstance(result.data, list):
        raise TypeError("Supabase returned a malformed RAG retrieval result.")
    return result.data
