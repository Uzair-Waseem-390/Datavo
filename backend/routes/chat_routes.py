from fastapi import APIRouter, HTTPException, Depends, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
from datetime import datetime

from core.database import get_db
from core import security
from models.user import User
from models.project import Project
from models.chat import ChatMessage
from schemas import chat_schema


router = APIRouter(prefix="/projects/{project_id}/chat", tags=["Chat"])


@router.get("/", response_model=chat_schema.ChatHistoryResponse)
def get_chat_history(
    project_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get chat history for a specific project.
    Messages are returned in chronological order (oldest first).
    """
    # Verify project belongs to user
    project = db.query(Project).filter(
        Project.project_id == project_id,
        Project.user_id == current_user.user_id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Get total count
    total = db.query(ChatMessage).filter(
        ChatMessage.project_id == project_id
    ).count()
    
    # Get messages (oldest first for chat display)
    messages = db.query(ChatMessage).filter(
        ChatMessage.project_id == project_id
    ).order_by(ChatMessage.created_at.asc()).offset(skip).limit(limit).all()
    
    return {
        "project_id": project_id,
        "messages": messages,
        "total": total
    }


@router.get("/recent", response_model=List[chat_schema.ChatMessageResponse])
def get_recent_messages(
    project_id: int,
    limit: int = Query(10, ge=1, le=50),
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get most recent messages for a project.
    """
    # Verify project belongs to user
    project = db.query(Project).filter(
        Project.project_id == project_id,
        Project.user_id == current_user.user_id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    messages = db.query(ChatMessage).filter(
        ChatMessage.project_id == project_id
    ).order_by(desc(ChatMessage.created_at)).limit(limit).all()
    
    # Return in chronological order for display
    return list(reversed(messages))


@router.delete("/clear", status_code=status.HTTP_204_NO_CONTENT)
def clear_chat_history(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Clear all chat messages for a project (for testing/debugging).
    """
    # Verify project belongs to user
    project = db.query(Project).filter(
        Project.project_id == project_id,
        Project.user_id == current_user.user_id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Delete all messages
    db.query(ChatMessage).filter(
        ChatMessage.project_id == project_id
    ).delete()
    
    db.commit()
    
    return None