from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime


# Request schema for sending a message in elicitation phase
class ElicitationMessageRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=10000)


# Response schema for elicitation (what AI returns)
class ElicitationResponse(BaseModel):
    updated_state: Dict[str, Any]
    open_questions: List[str]
    is_complete: bool
    
    class Config:
        from_attributes = True


# Response schema for the frontend after processing
class ElicitationResultResponse(BaseModel):
    message: str
    open_questions: List[str]
    is_complete: bool
    current_state: Dict[str, Any]
    project_phase: str


# Schema for greeting message (from DB, not AI)
class GreetingResponse(BaseModel):
    message: str
    type: str = "greeting"
    daily_quota_remaining: Optional[int] = None


# Schema for checking elicitation status
class ElicitationStatusResponse(BaseModel):
    project_id: int
    project_name: str
    phase: str
    is_elicitation_complete: bool
    open_questions_count: int
    open_questions: List[str]
    filled_fields: Dict[str, Any]
    progress_percentage: int