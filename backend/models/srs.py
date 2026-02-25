
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from core.database import Base


class SRSVersion(Base):
    __tablename__ = "srs_versions"

    version_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    project_id = Column(Integer, ForeignKey("projects.project_id", ondelete="CASCADE"), nullable=False)
    version_number = Column(Integer, nullable=False)  # 1, 2, 3, etc.
    created_at = Column(DateTime, default=datetime.utcnow)
    created_by = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    
    # Metadata about this version
    change_summary = Column(Text, nullable=True)
    llm_provider_used = Column(String, default="gemini")  # Track which LLM generated this
    
    # Is this the active version?
    is_active = Column(Boolean, default=True)
    
    # Relationships
    project = relationship("Project", back_populates="srs_versions")
    sections = relationship("SRSSection", back_populates="version", cascade="all, delete-orphan")
    user = relationship("User", foreign_keys=[created_by])


class SRSSection(Base):
    __tablename__ = "srs_sections"

    section_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    version_id = Column(Integer, ForeignKey("srs_versions.version_id", ondelete="CASCADE"), nullable=False)
    
    # Section details
    section_name = Column(String, nullable=False)  # Introduction, Actors, etc.
    section_order = Column(Integer, nullable=False)  # For ordering sections
    content = Column(Text, nullable=False)  # The actual content
    
    # For tracking revisions within a version
    revision_count = Column(Integer, default=1)
    last_updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    version = relationship("SRSVersion", back_populates="sections")