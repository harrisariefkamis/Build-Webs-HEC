from typing import Any, TypedDict


class RagGraphState(TypedDict, total=False):
    session_id: str
    user_message: str
    history: list[dict[str, str]]
    detected_category: str | None
    retrieved_docs: list[dict[str, Any]]
    needs_escalation: bool
    answer: str
