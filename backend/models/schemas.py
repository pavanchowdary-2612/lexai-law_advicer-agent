from pydantic import BaseModel
from typing import Optional


class Message(BaseModel):
    role: str       # "user" | "assistant"
    content: str


class ChatRequest(BaseModel):
    message: str
    country: str            # e.g. "India"
    country_code: str       # e.g. "IN"
    legal_system: str       # e.g. "Common Law"
    session_id: str         # Unique session identifier for LangGraph memory


class ChatResponse(BaseModel):
    response: str
    session_id: str
