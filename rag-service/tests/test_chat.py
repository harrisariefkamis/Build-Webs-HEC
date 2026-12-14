import sys
from dataclasses import replace
from pathlib import Path
from unittest.mock import Mock, patch
from uuid import UUID

import pytest
import requests

SERVICE_ROOT = Path(__file__).resolve().parents[1]
if str(SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(SERVICE_ROOT))

from app import config
from app.db import supabase_client
from app.main import create_app
from app.memory import redis_memory
from scripts.seed_and_test_retrieval import collect_knowledge


@pytest.fixture
def client():
    app = create_app()
    app.config["TESTING"] = True
    return app.test_client()


def test_health_ok(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.get_json() == {"status": "ok"}


def test_chat_rejects_empty_message(client):
    res = client.post("/api/v1/chat", json={"message": "   "})
    assert res.status_code == 400
    assert "error" in res.get_json()


def test_chat_rejects_oversized_message(client):
    res = client.post("/api/v1/chat", json={"message": "x" * 2001})
    assert res.status_code == 400
    assert "error" in res.get_json()


def test_chat_rejects_invalid_session_id(client):
    res = client.post(
        "/api/v1/chat",
        json={"message": "Info kelas", "session_id": "bad session id!"},
    )
    assert res.status_code == 400
    assert "error" in res.get_json()


@patch("app.graph.nodes.redis_memory.memory.append_exchange")
@patch("app.graph.nodes.redis_memory.memory.get_history", return_value=[])
@patch(
    "app.graph.nodes.retrieve_knowledge",
    side_effect=requests.ConnectionError("supabase down"),
)
def test_chat_survives_retrieval_failure(mock_retrieve, mock_get_history, mock_append, client):
    res = client.post("/api/v1/chat", json={"message": "Info kelas privat"})
    data = res.get_json()

    assert res.status_code == 200
    assert "WhatsApp" in data["reply"]
    assert data["needs_escalation"] is True
    assert data["sources"] == []
    mock_retrieve.assert_called_once()


@patch("app.graph.nodes.redis_memory.memory.append_exchange")
@patch("app.graph.nodes.redis_memory.memory.get_history", return_value=[])
@patch(
    "app.graph.nodes.retrieve_knowledge",
    return_value=[
        {
            "category": "program",
            "title": "Program & Jenjang HEC",
            "content": "Kelas reguler grup tersedia mulai dari Rp100.000.",
            "metadata": {},
            "similarity": 0.85,
        }
    ],
)
@patch("app.graph.nodes.requests.post")
def test_chat_end_to_end_with_mocks(
    mock_post, mock_retrieve, mock_get_history, mock_append, client
):
    res = client.post("/api/v1/chat", json={"message": "Berapa biaya kelas reguler?"})
    data = res.get_json()

    assert res.status_code == 200
    assert UUID(data["session_id"])
    assert "Rp100.000" in data["reply"]
    assert "Program & Jenjang HEC" in data["reply"]
    assert data["needs_escalation"] is True
    assert "WhatsApp" in data["reply"]
    assert len(data["sources"]) == 1
    mock_get_history.assert_called_once()
    mock_retrieve.assert_called_once()
    mock_post.assert_not_called()
    mock_append.assert_called_once()


@patch("app.graph.nodes.redis_memory.memory.append_exchange")
@patch("app.graph.nodes.redis_memory.memory.get_history", return_value=[])
@patch(
    "app.graph.nodes.retrieve_knowledge",
    return_value=[
        {
            "category": "program",
            "title": "Kelas Privat",
            "content": "Kelas privat tersedia dengan jadwal fleksibel.",
            "metadata": {},
            "similarity": 0.78,
        }
    ],
)
@patch("app.graph.nodes.requests.post")
def test_generate_qwen_falls_back_on_timeout(
    mock_post, mock_retrieve, mock_get_history, mock_append, client
):
    mock_post.side_effect = requests.Timeout("Ollama timeout")

    res = client.post("/api/v1/chat", json={"message": "Info kelas privat"})
    data = res.get_json()

    assert res.status_code == 200
    assert "Kelas Privat" in data["reply"]
    assert "jadwal fleksibel" in data["reply"]
    mock_post.assert_not_called()


def test_get_embedding_rejects_non_finite_values():
    with patch("app.db.supabase_client.requests.post") as mock_post:
        mock_post.return_value.json.return_value = {"embedding": [0.1] * 767 + [float("nan")]}
        mock_post.return_value.raise_for_status.return_value = None
        with pytest.raises(ValueError, match="768 dimensions"):
            supabase_client.get_embedding("uji embedding")


def test_redis_memory_keeps_last_ten_messages_on_fallback(monkeypatch):
    monkeypatch.setattr(redis_memory, "settings", replace(config.settings, chat_memory_ttl=120))
    mem = redis_memory.RedisChatMemory()
    mem._redis_enabled = False

    sid = "0195723e-83d9-4bf1-9c2b-6e8f2570ea39"
    for i in range(6):
        mem.append_exchange(sid, f"pertanyaan {i}", f"jawaban {i}")

    history = mem.get_history(sid)
    assert len(history) == 10
    assert history[0] == {"role": "user", "content": "pertanyaan 1"}
    assert history[-1] == {"role": "assistant", "content": "jawaban 5"}


def test_collect_knowledge_has_all_categories():
    items = collect_knowledge()
    assert {item["category"] for item in items} == {"program", "faq", "pendaftaran", "produk"}


def test_fallback_store_is_capped(monkeypatch):
    monkeypatch.setattr(redis_memory, "settings", replace(config.settings, chat_memory_ttl=120))
    monkeypatch.setattr(redis_memory, "MAX_SESSIONS", 2)
    mem = redis_memory.RedisChatMemory()
    mem._redis_enabled = False

    for index in range(4):
        mem.append_exchange(f"session-{index}", "halo", "hai")

    assert len(mem._fallback_store) <= 2