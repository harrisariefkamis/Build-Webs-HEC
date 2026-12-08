from typing import Any, NotRequired

from typing_extensions import TypedDict


class RagGraphState(TypedDict):
    session_id: str
    user_message: str
    history: NotRequired[list[dict[str, str]]]
    detected_category: NotRequired[str | None]
    retrieved_docs: NotRequired[list[dict[str, Any]]]
    needs_escalation: NotRequired[bool]
    answer: NotRequired[str]
