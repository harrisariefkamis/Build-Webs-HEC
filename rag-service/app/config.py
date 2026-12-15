import os
from dataclasses import dataclass, field

from dotenv import load_dotenv

load_dotenv()


def _env(*names: str, default: str = "") -> str:
    for name in names:
        value = os.getenv(name, "").strip()
        if value:
            return value
    return default


def _parse_int(env_name: str, default: int) -> int:
    raw = os.getenv(env_name, "").strip()
    if not raw:
        return default
    try:
        return int(raw)
    except ValueError:
        return default


def _parse_bool(env_name: str, default: bool = False) -> bool:
    raw = os.getenv(env_name, "").strip().lower()
    if not raw:
        return default
    return raw in {"1", "true", "yes", "on"}


def _parse_origins(env_name: str) -> list[str]:
    raw = os.getenv(env_name, "").strip()
    if not raw:
        return []
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


@dataclass(frozen=True)
class Settings:
    host: str = _env("HOST", default="0.0.0.0")
    port: int = _parse_int("PORT", 5001)
    flask_debug: bool = _parse_bool("FLASK_DEBUG", False)
    ollama_base_url: str = _env(
        "OLLAMA_BASE_URL", default="http://localhost:11434"
    ).rstrip("/")
    ollama_chat_model: str = _env("OLLAMA_CHAT_MODEL", default="qwen2.5:7b")
    ollama_embed_model: str = _env("OLLAMA_EMBED_MODEL", default="nomic-embed-text")
    ollama_chat_timeout: int = _parse_int("OLLAMA_CHAT_TIMEOUT", 30)
    ollama_embed_timeout: int = _parse_int("OLLAMA_EMBED_TIMEOUT", 15)
    answer_mode: str = _env("ANSWER_MODE", default="grounded").lower()
    max_history_messages: int = _parse_int("MAX_HISTORY_MESSAGES", 4)
    supabase_url: str = _env("SUPABASE_URL")
    supabase_service_role_key: str = _env("SUPABASE_SERVICE_ROLE_KEY")
    supabase_public_key: str = _env(
        "SUPABASE_PUBLIC_KEY",
        "SUPABASE_PUBLISHABLE_KEY",
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    )
    redis_url: str = _env("REDIS_URL", default="redis://localhost:6379/0")
    chat_memory_ttl: int = _parse_int("CHAT_MEMORY_TTL", 86400)
    cors_origins: list[str] = field(default_factory=lambda: _parse_origins("CORS_ORIGINS"))


settings = Settings()
