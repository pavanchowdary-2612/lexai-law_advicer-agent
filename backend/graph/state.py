from typing import TypedDict, Annotated
from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages


class AgentState(TypedDict):
    # Conversation messages — accumulated across turns
    messages: Annotated[list[BaseMessage], add_messages]

    # Jurisdiction info — overwritten on each call
    country: str
    country_code: str
    legal_system: str
