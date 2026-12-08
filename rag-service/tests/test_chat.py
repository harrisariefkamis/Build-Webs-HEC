import sys
from dataclasses import replace
from pathlib import Path
from unittest.mock import Mock, patch
from uuid import UUID

import pytest
import requests

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.db import supabase_client
from app.graph.state import RagGraphState
from app.main import create_app
from app.memory import redis_memory
from scripts.seed_and_test_retrieval import collect_knowledge

from app import config


@pytest.fixture
def client():
    app = create_app()
    app.config["TESTING"] = True
    return app.test_client()


def test_health_returns_ok(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.get_json() == {"status": "ok"}


@patch("app.graph.nodes.memory.append_exchange")
@patch("app.graph.nodes.memory.get_history", return_value=[])
@patch(
    "app.graph.nodes.retrieve_knowledge",
    return_value=[
        {
            "category": "program",
            "title": "Program anak",
            "content": "Kelas tersedia untuk anak.",
            "metadata": {},
            "similarity": 0.81,
        }
    ],
)
@patch("app.graph.nodes.requests.post")
def test_chat_runs_workflow_with_mocked_ollama_supabase_and_redis(
    mock_post,
    mock_retrieve,
    mock_get_history,
    mock_append_exchange,
    client,
):
    mock_post.return_value = Mock(
        status_code=200,
        json=lambda: {"message": {"content": "HEC memiliki program untuk anak."}},
    )
    mock_post.return_value.raise_for_status.return_value = None

    response = client.post(
        "/api/v1/chat",
        json={"message": "Berapa harga program untuk anak?"},
    )
    payload = response.get_json()

    assert response.status_code == 200
    assert UUID(payload["session_id"])
    assert payload["reply"] == "HEC memiliki program untuk anak."
    assert payload["needs_escalation"] is True
    assert payload["sources"] == [
        {
            "title": "Program anak",
            "category": "program",
            "similarity": 0.81,
        }
    ]
    mock_get_history.assert_called_once()
    mock_retrieve.assert_called_once()
    mock_post.assert_called_once()
    mock_append_exchange.assert_called_once()


def test_chat_rejects_empty_message(client):
    response = client.post("/api/v1/chat", json={"message": "  "})

    assert response.status_code == 400
    assert "error" in response.get_json()


@patch("app.graph.nodes.requests.post")
def test_generate_qwen_falls_back_to_supabase_context(mock_post):
    from app.graph.nodes import generate_qwen

    mock_post.side_effect = requests.Timeout()
    state: RagGraphState = {
        "session_id": "0195723e-83d9-4bf1-9c2b-6e8f2570ea39",
        "history": [],
        "user_message": "Program untuk anak",
        "retrieved_docs": [
            {
                "title": "Program HEC: Sprinter",
                "content": "Program untuk usia 11 sampai 14 tahun.",
                "category": "program",
            }
        ],
    }

    answer = generate_qwen(state)

    assert "Sprinter" in answer["answer"]
    assert "WhatsApp" in answer["answer"]


@patch("app.db.supabase_client.requests.post")
def test_get_embedding_rejects_non_finite_values(mock_post):
    mock_post.return_value.json.return_value = {
        "embedding": [0.1] * 767 + [float("nan")]
    }

    with pytest.raises(ValueError, match="768 dimensions"):
        supabase_client.get_embedding("sample text")


def test_retrieve_knowledge_calls_supabase_rpc(monkeypatch):
    test_settings = replace(
        config.settings,
        supabase_url="https://example.supabase.co",
        supabase_service_role_key="test-service-key",
    )
    monkeypatch.setattr(config, "settings", test_settings)
    monkeypatch.setattr(supabase_client, "settings", test_settings)

    rpc_result = Mock(data=[{"title": "FAQ", "similarity": 0.7}])
    rpc_builder = Mock()
    rpc_builder.execute.return_value = rpc_result
    mock_client = Mock()
    mock_client.rpc.return_value = rpc_builder

    monkeypatch.setattr(
        supabase_client,
        "create_client",
        Mock(return_value=mock_client),
    )
    mock_embedding = Mock(return_value=[0.1] * 768)
    monkeypatch.setattr(supabase_client, "get_embedding", mock_embedding)

    result = supabase_client.retrieve_knowledge("kelas untuk anak", category="program")

    assert result == [{"title": "FAQ", "similarity": 0.7}]
    mock_embedding.assert_called_once_with("kelas untuk anak")
    mock_client.rpc.assert_called_once_with(
        "match_hec_knowledge",
        {
            "query_embedding": [0.1] * 768,
            "match_threshold": 0.25,
            "match_count": 4,
            "filter_category": "program",
        },
    )


def test_redis_memory_falls_back_and_keeps_only_last_ten_messages(monkeypatch):
    test_settings = replace(config.settings, chat_memory_ttl=120)
    monkeypatch.setattr(redis_memory, "settings", test_settings)

    memory = redis_memory.RedisChatMemory()
    redis_client = Mock()
    redis_client.lrange.side_effect = redis_memory.redis.ConnectionError(
        "Redis unavailable"
    )
    memory._client = redis_client

    session_id = "0195723e-83d9-4bf1-9c2b-6e8f2570ea39"
    assert memory.get_history(session_id) == []

    for index in range(6):
        memory.append_exchange(session_id, f"question {index}", f"answer {index}")

    history = memory.get_history(session_id)
    assert memory._redis_enabled is False
    assert len(history) == 10
    assert history[0] == {"role": "user", "content": "question 1"}
    assert history[-1] == {"role": "assistant", "content": "answer 5"}


def test_redis_corrupt_history_delete_failure_disables_redis(monkeypatch):
    monkeypatch.setattr(redis_memory, "settings", config.settings)
    memory = redis_memory.RedisChatMemory()
    redis_client = Mock()
    redis_client.lrange.return_value = [b"invalid-json"]
    redis_client.delete.side_effect = redis_memory.redis.ConnectionError(
        "Redis unavailable"
    )
    memory._client = redis_client

    assert memory.get_history("0195723e-83d9-4bf1-9c2b-6e8f2570ea39") == []
    assert memory._redis_enabled is False


def test_seeder_collects_all_supported_knowledge_categories():
    entries = collect_knowledge()
    categories = {entry["category"] for entry in entries}

    assert len(entries) >= 4
    assert categories == {"program", "faq", "pendaftaran", "produk"}
    for entry in entries:
        assert entry.get("title")
        assert entry.get("source_key")
        assert entry.get("content")
        assert isinstance(entry.get("metadata"), dict)
