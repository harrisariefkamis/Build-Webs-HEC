import logging
from uuid import UUID, uuid4

from flask import Blueprint, jsonify, request

from app.graph.workflow import chat_graph

logger = logging.getLogger(__name__)
chat_blueprint = Blueprint("chat", __name__)
MAX_MESSAGE_LENGTH = 2000


@chat_blueprint.get("/health")
def health():
    return jsonify({"status": "ok"})


@chat_blueprint.post("/api/v1/chat")
def chat():
    if not request.is_json:
        return jsonify({"error": "Content-Type harus application/json."}), 415

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Body JSON tidak valid."}), 400

    message = payload.get("message")
    if not isinstance(message, str) or not message.strip():
        return jsonify({"error": "Pesan tidak boleh kosong."}), 400
    message = message.strip()
    if len(message) > MAX_MESSAGE_LENGTH:
        return jsonify(
            {"error": f"Pesan maksimal {MAX_MESSAGE_LENGTH} karakter."}
        ), 400

    session_id = payload.get("session_id")
    if session_id is None:
        session_id = str(uuid4())
    elif not isinstance(session_id, str):
        return jsonify({"error": "session_id harus berupa UUID."}), 400
    else:
        try:
            session_id = str(UUID(session_id))
        except ValueError:
            return jsonify({"error": "session_id harus berupa UUID."}), 400

    try:
        result = chat_graph.invoke(
            {"session_id": session_id, "user_message": message}
        )
        reply = result.get("answer")
        if not isinstance(reply, str) or not reply.strip():
            raise RuntimeError("Chat workflow returned no answer.")

        sources = [
            {
                "title": document.get("title", "Informasi HEC"),
                "category": document.get("category", "info"),
                "similarity": document.get("similarity"),
            }
            for document in result.get("retrieved_docs", [])
        ]
        return jsonify(
            {
                "session_id": session_id,
                "reply": reply.strip(),
                "needs_escalation": bool(result.get("needs_escalation", False)),
                "sources": sources,
            }
        )
    except Exception:
        logger.exception("HEC RAG chat workflow failed.")
        return jsonify(
            {"error": "Layanan chat sedang bermasalah. Silakan coba kembali."}
        ), 503
