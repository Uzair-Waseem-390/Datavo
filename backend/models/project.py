from sqlalchemy import Column, String, DateTime, Integer, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from core.database import Base


class Project(Base):
    __tablename__ = "projects"

    project_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    
    # Workflow phase - matches the phases from your documentation
    phase = Column(String, nullable=False, default="PHASE_ELICITATION")
    
    # Structured requirement state (JSON)
    structured_state = Column(JSON, nullable=False, default=dict)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="projects")
    chat_messages = relationship("ChatMessage", back_populates="project", cascade="all, delete-orphan")
    srs_versions = relationship("SRSVersion", back_populates="project", cascade="all, delete-orphan")
    schema_plans = relationship("SchemaPlan", back_populates="project", cascade="all, delete-orphan")
    schema_versions = relationship("SchemaVersion", back_populates="project", cascade="all, delete-orphan")
    # Will add relationships for SRS sections, schema plans etc. later
    # srs_sections = relationship("SRSSection", back_populates="project", cascade="all, delete-orphan")
    # schema_plans = relationship("SchemaPlan", back_populates="project", cascade="all, delete-orphan")
    # chat_messages = relationship("ChatMessage", back_populates="project", cascade="all, delete-orphan")