import json
import threading
import time
from collections import defaultdict
from typing import Any

import redis

from app.config import settings

MAX_MESSAGES = 10
MAX_SESSIONS = 500


class RedisChatMemory:
    def __init__(self) -> None:
        self._client: Any = None
        self._redis_enabled = True
        self._lock = threading.Lock()
        self._fallback_store: dict[str, list[tuple[float, dict[str, str]]]] = defaultdict(list)

    def _get_client(self) -> Any:
        if not self._redis_enabled:
            return None
        if self._client is None:
            self._client = redis.Redis.from_url(
                settings.redis_url,
                decode_responses=False,
                socket_connect_timeout=1,
                socket_timeout=1,
            )
        return self._client

    @staticmethod
    def _key(session_id: str) -> str:
        return f"hec:chat:{session_id}"

    def _prune_fallback(self, session_id: str) -> list[dict[str, str]]:
        now = time.time()
        ttl = max(1, settings.chat_memory_ttl)
        with self._lock:
            valid = [
                (ts, msg)
                for ts, msg in self._fallback_store.get(session_id, [])
                if now - ts <= ttl
            ][-MAX_MESSAGES:]
            self._fallback_store[session_id] = valid
            return [msg for _, msg in valid]

    def _trim_sessions_locked(self) -> None:
        if len(self._fallback_store) <= MAX_SESSIONS:
            return
        ordered = sorted(
            self._fallback_store.items(),
            key=lambda item: item[1][-1][0] if item[1] else 0.0,
        )
        for session_id, _ in ordered[: len(self._fallback_store) - MAX_SESSIONS]:
            self._fallback_store.pop(session_id, None)

    def get_history(self, session_id: str) -> list[dict[str, str]]:
        client = self._get_client()
        if client is not None:
            key = self._key(session_id)
            try:
                raw_items = client.lrange(key, -MAX_MESSAGES, -1)
                messages: list[dict[str, str]] = []
                for item in raw_items:
                    text = item.decode("utf-8") if isinstance(item, bytes) else str(item)
                    parsed = json.loads(text)
                    if (
                        isinstance(parsed, dict)
                        and parsed.get("role") in {"user", "assistant"}
                        and isinstance(parsed.get("content"), str)
                    ):
                        messages.append(
                            {"role": parsed["role"], "content": parsed["content"]}
                        )
                    else:
                        raise ValueError("Invalid message structure")
                return messages
            except (redis.RedisError, json.JSONDecodeError, ValueError):
                try:
                    client.delete(key)
                except redis.RedisError:
                    pass
                self._redis_enabled = False

        return self._prune_fallback(session_id)

    def append_exchange(self, session_id: str, user_message: str, assistant_reply: str) -> None:
        pair = [
            {"role": "user", "content": user_message},
            {"role": "assistant", "content": assistant_reply},
        ]
        client = self._get_client()
        if client is not None:
            key = self._key(session_id)
            try:
                pipe = client.pipeline()
                for entry in pair:
                    pipe.rpush(key, json.dumps(entry, ensure_ascii=False))
                pipe.ltrim(key, -MAX_MESSAGES, -1)
                pipe.expire(key, max(1, settings.chat_memory_ttl))
                pipe.execute()
                return
            except redis.RedisError:
                self._redis_enabled = False

        now = time.time()
        with self._lock:
            current = list(self._fallback_store.get(session_id, []))
            for entry in pair:
                current.append((now, entry))
            self._fallback_store[session_id] = current[-MAX_MESSAGES:]
            self._trim_sessions_locked()


memory = RedisChatMemory()
