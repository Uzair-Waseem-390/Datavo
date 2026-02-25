from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List, Dict, Any


class ChatMessageBase(BaseModel):
    content: str
    sender: str  # 'user' or 'assistant'


class ChatMessageCreate(ChatMessageBase):
    project_id: int
    is_question: bool = False
    message_metadata: Optional[Dict[str, Any]] = None


class ChatMessageResponse(ChatMessageBase):
    message_id: int
    project_id: int
    user_id: int
    is_question: bool
    message_metadata: Optional[Dict[str, Any]] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ChatHistoryResponse(BaseModel):
    project_id: int
    messages: List[ChatMessageResponse]
    total: int