import json
import logging
import threading
import time
from uuid import UUID

import redis

from app.config import settings

logger = logging.getLogger(__name__)
MAX_HISTORY_MESSAGES = 10


class RedisChatMemory:
    def __init__(self) -> None:
        self._client = (
            redis.Redis.from_url(
                settings.redis_url,
                socket_connect_timeout=1,
                socket_timeout=1,
            )
            if settings.redis_url
            else None
        )
        self._redis_enabled = self._client is not None
        self._fallback: dict[str, tuple[float, list[dict[str, str]]]] = {}
        self._lock = threading.RLock()

    @staticmethod
    def _key(session_id: str) -> str:
        return f"hec:chat:{UUID(session_id)}"

    def _fallback_history(self, key: str) -> list[dict[str, str]]:
        with self._lock:
            now = time.monotonic()
            expired_keys = [
                stored_key
                for stored_key, (expires_at, _) in self._fallback.items()
                if expires_at <= now
            ]
            for expired_key in expired_keys:
                self._fallback.pop(expired_key, None)

            entry = self._fallback.get(key)
            if entry is None:
                return []
            _, history = entry
            return list(history[-MAX_HISTORY_MESSAGES:])

    def _disable_redis(self, error: Exception) -> None:
        logger.warning(
            "Redis chat memory is unavailable; using process-local memory: %s",
            type(error).__name__,
        )
        self._redis_enabled = False

    def get_history(self, session_id: str) -> list[dict[str, str]]:
        key = self._key(session_id)
        if self._redis_enabled and self._client:
            try:
                raw_messages = self._client.lrange(key, -MAX_HISTORY_MESSAGES, -1)
                history = [json.loads(message) for message in raw_messages]
                if not all(
                    isinstance(message, dict)
                    and message.get("role") in {"user", "assistant"}
                    and isinstance(message.get("content"), str)
                    for message in history
                ):
                    raise ValueError("Invalid chat history stored in Redis.")
                return history[-MAX_HISTORY_MESSAGES:]
            except (redis.RedisError, OSError) as error:
                self._disable_redis(error)
            except (json.JSONDecodeError, TypeError, ValueError) as error:
                logger.error("Invalid chat history found in Redis: %s", error)
                try:
                    self._client.delete(key)
                except (redis.RedisError, OSError) as redis_error:
                    self._disable_redis(redis_error)
                return []
        return self._fallback_history(key)

    def append_exchange(
        self, session_id: str, user_message: str, assistant_message: str
    ) -> None:
        key = self._key(session_id)
        messages = [
            {"role": "user", "content": user_message},
            {"role": "assistant", "content": assistant_message},
        ]

        if self._redis_enabled and self._client:
            try:
                pipeline = self._client.pipeline()
                for message in messages:
                    pipeline.rpush(key, json.dumps(message, ensure_ascii=False))
                pipeline.ltrim(key, -MAX_HISTORY_MESSAGES, -1)
                pipeline.expire(key, settings.chat_memory_ttl)
                pipeline.execute()
                return
            except (redis.RedisError, OSError) as error:
                self._disable_redis(error)

        with self._lock:
            current_history = self._fallback_history(key)
            current_history.extend(messages)
            self._fallback[key] = (
                time.monotonic() + settings.chat_memory_ttl,
                current_history[-MAX_HISTORY_MESSAGES:],
            )


memory = RedisChatMemory()
