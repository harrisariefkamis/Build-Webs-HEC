from langgraph.graph import END, START, StateGraph

from app.graph.nodes import (
    generate_qwen,
    load_memory,
    mark_escalation,
    retrieve_supabase,
    save_memory,
)
from app.graph.state import RagGraphState


def _build_graph():
    graph = StateGraph(RagGraphState)

    graph.add_node("load_memory", load_memory)
    graph.add_node("retrieve_supabase", retrieve_supabase)
    graph.add_node("generate_qwen", generate_qwen)
    graph.add_node("mark_escalation", mark_escalation)
    graph.add_node("save_memory", save_memory)

    graph.add_edge(START, "load_memory")
    graph.add_edge("load_memory", "retrieve_supabase")
    graph.add_edge("retrieve_supabase", "generate_qwen")
    graph.add_edge("generate_qwen", "mark_escalation")
    graph.add_edge("mark_escalation", "save_memory")
    graph.add_edge("save_memory", END)

    return graph.compile()


chat_graph = _build_graph()