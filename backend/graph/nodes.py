import os
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import SystemMessage
from langchain_core.tools import tool
from graph.state import AgentState
from prompts.legal_system_prompt import build_system_prompt

try:
    from tavily import TavilyClient
    TAVILY_AVAILABLE = True
except ImportError:
    TAVILY_AVAILABLE = False


# ─── Web Search Tool ──────────────────────────────────────────
@tool
def search_web(query: str) -> str:
    """
    Search the internet for live legal information. Use this tool when you need to find:
    - Official complaint portals and their exact URLs (e.g. "official cyber crime portal India URL 2024")
    - Required documents for filing complaints at specific portals
    - Recent court case precedents and outcomes (e.g. "Supreme Court India consumer fraud 2023 judgment")
    - Current laws, amendments, and legal updates
    - Contact details and helpline numbers for legal bodies
    - Government agency websites for any country

    Always use specific, targeted search queries for best results.

    Args:
        query: Specific search query string
    """
    api_key = os.getenv("TAVILY_API_KEY")

    if not api_key or api_key == "your_tavily_api_key_here":
        return (
            "Web search is not configured (TAVILY_API_KEY missing). "
            "Provide resources from your training knowledge instead, "
            "and note to the user that they should verify URLs independently."
        )

    if not TAVILY_AVAILABLE:
        return "Tavily library not installed. Use known resources from training knowledge."

    try:
        client = TavilyClient(api_key=api_key)
        response = client.search(
            query=query,
            max_results=5,
            search_depth="advanced",
            include_answer=True,
        )

        parts = []

        if response.get("answer"):
            parts.append(f"Quick Answer: {response['answer']}\n")

        for i, result in enumerate(response.get("results", []), 1):
            parts.append(f"[Result {i}]")
            parts.append(f"Title: {result.get('title', 'N/A')}")
            parts.append(f"URL: {result.get('url', 'N/A')}")
            content = result.get("content", "")[:400]
            parts.append(f"Details: {content}")
            parts.append("")

        return "\n".join(parts) if parts else "No results found for this query."

    except Exception as e:
        return f"Search error: {str(e)}. Use training knowledge as fallback."


# ─── Tools list ───────────────────────────────────────────────
TOOLS = [search_web]


# ─── LLM with tools bound ─────────────────────────────────────
def get_llm() -> ChatGoogleGenerativeAI:
    return ChatGoogleGenerativeAI(
        model="gemini-2.0-flash",
        google_api_key=os.getenv("GEMINI_API_KEY"),
        streaming=True,
        temperature=0.3,
    ).bind_tools(TOOLS)


# ─── Main agent node ──────────────────────────────────────────
async def legal_advisor_node(state: AgentState) -> dict:
    """
    Core legal advisor node. Uses Gemini with tool-calling enabled.
    When it needs official resources or case precedents, it calls search_web.
    """
    llm = get_llm()

    system_prompt = build_system_prompt(
        country=state.get("country", "your country"),
        legal_system=state.get("legal_system", "Common Law"),
    )

    messages_with_system = [SystemMessage(content=system_prompt)] + list(state["messages"])
    response = await llm.ainvoke(messages_with_system)
    return {"messages": [response]}
