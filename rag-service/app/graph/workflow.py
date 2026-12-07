from langgraph.graph import END, START, StateGraph

from app.graph.nodes import (
    generate_qwen,
    is_escalation_needed,
    load_memory,
    mark_escalation,
    retrieve_supabase,
    save_memory,
)
from app.graph.state import RagGraphState

builder = StateGraph(RagGraphState)
builder.add_node("load_memory", load_memory)
builder.add_node("retrieve_supabase", retrieve_supabase)
builder.add_node("generate_qwen", generate_qwen)
builder.add_node("mark_escalation", mark_escalation)
builder.add_node("save_memory", save_memory)

builder.add_edge(START, "load_memory")
builder.add_edge("load_memory", "retrieve_supabase")
builder.add_edge("retrieve_supabase", "generate_qwen")
builder.add_conditional_edges(
    "generate_qwen",
    lambda state: (
        "mark_escalation"
        if is_escalation_needed(state)
        else "save_memory"
    ),
    {
        "mark_escalation": "mark_escalation",
        "save_memory": "save_memory",
    },
)
builder.add_edge("mark_escalation", "save_memory")
builder.add_edge("save_memory", END)

chat_graph = builder.compile()
