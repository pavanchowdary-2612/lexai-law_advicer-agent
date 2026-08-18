import json
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from langchain_core.messages import HumanMessage, AIMessage
from models.schemas import ChatRequest
from graph.graph import graph

router = APIRouter()


@router.post("/chat/stream")
async def chat_stream(request: ChatRequest):
    """
    Streaming SSE endpoint for the LexAI legal advisor agent.

    SSE event types emitted:
      {"text": "..."}           — AI response token
      {"tool_start": true, "query": "..."} — Agent started a web search
      {"tool_end": true}        — Web search completed
      {"done": true}            — Turn complete
      {"error": "..."}          — Error occurred
    """
    async def generate():
        config = {"configurable": {"thread_id": request.session_id}}

        input_data = {
            "messages": [HumanMessage(content=request.message)],
            "country": request.country,
            "country_code": request.country_code,
            "legal_system": request.legal_system,
        }

        try:
            async for event in graph.astream_events(input_data, config=config, version="v2"):
                event_type = event.get("event")

                # ── Stream AI response tokens ──────────────────
                if event_type == "on_chat_model_stream":
                    chunk = event["data"].get("chunk")
                    if chunk and chunk.content:
                        content = chunk.content
                        if isinstance(content, str) and content:
                            yield f"data: {json.dumps({'text': content})}\n\n"
                        elif isinstance(content, list):
                            for part in content:
                                if isinstance(part, dict) and part.get("text"):
                                    yield f"data: {json.dumps({'text': part['text']})}\n\n"

                # ── Tool search started ────────────────────────
                elif event_type == "on_tool_start":
                    tool_input = event["data"].get("input", {})
                    query = ""
                    if isinstance(tool_input, dict):
                        query = tool_input.get("query", "")
                    elif isinstance(tool_input, str):
                        query = tool_input
                    yield f"data: {json.dumps({'tool_start': True, 'query': query})}\n\n"

                # ── Tool search finished ───────────────────────
                elif event_type == "on_tool_end":
                    yield f"data: {json.dumps({'tool_end': True})}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

        yield f"data: {json.dumps({'done': True})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        }
    )
