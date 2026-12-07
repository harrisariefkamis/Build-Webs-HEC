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
    embedding = payload.get("embedding")
    if (
        not isinstance(embedding, list)
        or len(embedding) != EMBEDDING_DIMENSIONS
        or not all(isinstance(value, (int, float)) for value in embedding)
    ):
        raise ValueError(
            f"Ollama must return an embedding with {EMBEDDING_DIMENSIONS} dimensions."
        )
    return [float(value) for value in embedding]


def _get_supabase_client():
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError(
            "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY for the RAG service."
        )
    return create_client(
        settings.supabase_url, settings.supabase_service_role_key
    )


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
    if not 0 <= match_threshold <= 1:
        raise ValueError("match_threshold must be between 0 and 1.")

    supabase = _get_supabase_client()
    embedding = get_embedding(query)
    result = (
        supabase
        .rpc(
            "match_hec_knowledge",
            {
                "query_embedding": embedding,
                "match_threshold": match_threshold,
                "match_count": match_count,
                "filter_category": category,
            },
        )
        .execute()
    )
    if result.data is None:
        raise RuntimeError("Supabase returned no RAG retrieval result.")
    return result.data
