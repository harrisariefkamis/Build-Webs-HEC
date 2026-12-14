from typing import Any, Literal, TypedDict


class ChatMessage(TypedDict):
    role: Literal["user", "assistant", "system"]
    content: str


class RagGraphState(TypedDict, total=False):
    session_id: str
    user_message: str
    history: list[ChatMessage]
    detected_category: str | None
    retrieved_docs: list[dict[str, Any]]
    needs_escalation: bool
    answer: str