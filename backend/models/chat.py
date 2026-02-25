from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from core.database import Base


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    message_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    project_id = Column(Integer, ForeignKey("projects.project_id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    
    # Message content
    content = Column(Text, nullable=False)
    
    # Who sent it: 'user' or 'assistant'
    sender = Column(String, nullable=False)  # 'user' or 'assistant'
    
    # For assistant messages, track if they are questions from elicitation
    is_question = Column(Integer, default=0)  # 0 = false, 1 = true
    
    # Metadata (like which open_questions this relates to)
    message_metadata = Column(JSON, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    project = relationship("Project", back_populates="chat_messages")
    user = relationship("User", back_populates="chat_messages")