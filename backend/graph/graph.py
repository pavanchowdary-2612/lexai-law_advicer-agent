from langgraph.graph import StateGraph, END
from langgraph.checkpoint.memory import MemorySaver
from langgraph.prebuilt import ToolNode
from langchain_core.messages import AIMessage
from graph.state import AgentState
from graph.nodes import legal_advisor_node, TOOLS


def should_continue(state: AgentState) -> str:
    """
    Routing function — decides whether agent needs to call a tool or is done.
    If the last AI message contains tool_calls → run the tools.
    Otherwise → end the turn.
    """
    last_message = state["messages"][-1]
    if isinstance(last_message, AIMessage) and last_message.tool_calls:
        return "tools"
    return END


def create_graph():
    """
    LexAI ReAct Agent Graph:

        START
          ↓
    [legal_advisor] ──── needs tool? ──→ [tools] ──→ back to [legal_advisor]
          ↓ (done)
         END

    The agent can call search_web multiple times before giving its final response.
    MemorySaver persists full conversation history per session_id.
    """
    tool_node = ToolNode(TOOLS)

    builder = StateGraph(AgentState)

    # Nodes
    builder.add_node("legal_advisor", legal_advisor_node)
    builder.add_node("tools", tool_node)

    # Entry point
    builder.set_entry_point("legal_advisor")

    # After advisor responds: check if tool call needed
    builder.add_conditional_edges(
        "legal_advisor",
        should_continue,
        {
            "tools": "tools",   # → run the search tool
            END: END,           # → done, stream response to user
        }
    )

    # After tool finishes: go back to advisor with results
    builder.add_edge("tools", "legal_advisor")

    checkpointer = MemorySaver()
    return builder.compile(checkpointer=checkpointer)


# Singleton — compiled once at startup
graph = create_graph()
