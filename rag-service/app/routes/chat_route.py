import re
from typing import Any
from uuid import uuid4

from flask import Blueprint, jsonify, request

from app.graph.workflow import chat_graph

chat_bp = Blueprint("chat", __name__)

MAX_MESSAGE_LENGTH = 2000
SESSION_ID_PATTERN = re.compile(r"^[A-Za-z0-9_-]{8,128}$")


@chat_bp.get("/health")
def health():
    return jsonify({"status": "ok"}), 200


@chat_bp.post("/api/v1/chat")
def chat():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({"error": "Request body must be valid JSON."}), 400

    raw_message = body.get("message")
    if not isinstance(raw_message, str) or not raw_message.strip():
        return jsonify({"error": "Field 'message' is required."}), 400

    message = raw_message.strip()
    if len(message) > MAX_MESSAGE_LENGTH:
        return (
            jsonify({"error": f"Message must be at most {MAX_MESSAGE_LENGTH} characters."}),
            400,
        )

    raw_session = body.get("session_id")
    if isinstance(raw_session, str) and raw_session.strip():
        session_id = raw_session.strip()
        if not SESSION_ID_PATTERN.fullmatch(session_id):
            return jsonify({"error": "Field 'session_id' is invalid."}), 400
    else:
        session_id = str(uuid4())

    result: dict[str, Any] = chat_graph.invoke(
        {
            "session_id": session_id,
            "user_message": message,
        }
    )

    retrieved_docs = result.get("retrieved_docs") or []
    sources = [
        {
            "title": doc.get("title"),
            "category": doc.get("category"),
            "similarity": doc.get("similarity"),
        }
        for doc in retrieved_docs
        if isinstance(doc, dict)
    ]

    return (
        jsonify(
            {
                "session_id": session_id,
                "reply": result.get("answer", ""),
                "needs_escalation": bool(result.get("needs_escalation", False)),
                "sources": sources,
            }
        ),
        200,
    )
