import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env")


def _read_int(name: str, default: int, minimum: int, maximum: int) -> int:
    raw_value = os.getenv(name)
    try:
        value = int(raw_value) if raw_value else default
    except ValueError as error:
        raise ValueError(f"{name} must be an integer.") from error

    if not minimum <= value <= maximum:
        raise ValueError(f"{name} must be between {minimum} and {maximum}.")
    return value


@dataclass(frozen=True)
class Settings:
    host: str
    port: int
    ollama_base_url: str
    ollama_chat_model: str
    ollama_embed_model: str
    supabase_url: str
    supabase_service_role_key: str
    supabase_public_key: str
    redis_url: str
    chat_memory_ttl: int
    ollama_chat_timeout: int
    cors_origins: tuple[str, ...]


def load_settings() -> Settings:
    origins = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    )
    return Settings(
        host=(os.getenv("HOST") or "127.0.0.1").strip() or "127.0.0.1",
        port=_read_int("PORT", 5001, 1, 65535),
        ollama_base_url=(os.getenv("OLLAMA_BASE_URL") or "http://localhost:11434")
        .strip()
        .rstrip("/")
        or "http://localhost:11434",
        ollama_chat_model=(os.getenv("OLLAMA_CHAT_MODEL") or "qwen2.5:7b").strip()
        or "qwen2.5:7b",
        ollama_embed_model=(
            os.getenv("OLLAMA_EMBED_MODEL") or "nomic-embed-text"
        ).strip()
        or "nomic-embed-text",
        supabase_url=os.getenv("SUPABASE_URL", "").strip(),
        supabase_service_role_key=os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip(),
        supabase_public_key=(
            os.getenv("SUPABASE_PUBLISHABLE_KEY")
            or os.getenv("SUPABASE_ANON_KEY")
            or os.getenv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
            or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
            or ""
        ).strip(),
        redis_url=os.getenv("REDIS_URL", "redis://localhost:6379/0").strip(),
        chat_memory_ttl=_read_int("CHAT_MEMORY_TTL", 86400, 60, 2_592_000),
        ollama_chat_timeout=_read_int("OLLAMA_CHAT_TIMEOUT", 60, 10, 600),
        cors_origins=tuple(
            origin.strip() for origin in origins.split(",") if origin.strip()
        ),
    )


settings = load_settings()
