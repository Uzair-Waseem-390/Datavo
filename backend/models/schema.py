from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Boolean, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from core.database import Base


class SchemaPlan(Base):
    __tablename__ = "schema_plans"

    plan_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    project_id = Column(Integer, ForeignKey("projects.project_id", ondelete="CASCADE"), nullable=False)
    version_number = Column(Integer, nullable=False)  # 1, 2, 3, etc.
    created_at = Column(DateTime, default=datetime.utcnow)
    created_by = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    
    # Metadata
    change_summary = Column(Text, nullable=True)
    llm_provider_used = Column(String, default="gemini")
    
    # Is this the active plan?
    is_active = Column(Boolean, default=True)
    
    # Relationships
    project = relationship("Project", back_populates="schema_plans")
    tables = relationship("Table", back_populates="plan", cascade="all, delete-orphan")
    user = relationship("User", foreign_keys=[created_by])


class Table(Base):
    __tablename__ = "tables"

    table_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    plan_id = Column(Integer, ForeignKey("schema_plans.plan_id", ondelete="CASCADE"), nullable=False)
    
    # Table details
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    table_order = Column(Integer, nullable=False)  # For ordering tables
    
    # Status
    is_generated = Column(Boolean, default=False)  # Has schema been generated?
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    plan = relationship("SchemaPlan", back_populates="tables")
    schema = relationship("TableSchema", back_populates="table", uselist=False, cascade="all, delete-orphan")


class TableSchema(Base):
    __tablename__ = "table_schemas"

    schema_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    table_id = Column(Integer, ForeignKey("tables.table_id", ondelete="CASCADE"), nullable=False, unique=True)
    
    # Schema details stored as JSON for flexibility
    columns = Column(JSON, nullable=False)  # List of columns with their properties
    primary_key = Column(JSON, nullable=True)  # Primary key definition
    foreign_keys = Column(JSON, nullable=True)  # List of foreign keys
    indexes = Column(JSON, nullable=True)  # List of indexes
    constraints = Column(JSON, nullable=True)  # Additional constraints
    
    # Version tracking
    version_number = Column(Integer, default=1)
    last_updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    table = relationship("Table", back_populates="schema")


class SchemaVersion(Base):
    __tablename__ = "schema_versions"

    version_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    project_id = Column(Integer, ForeignKey("projects.project_id", ondelete="CASCADE"), nullable=False)
    version_number = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    created_by = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    
    # Snapshot of the entire schema at this version
    schema_snapshot = Column(JSON, nullable=False)
    
    # Metadata
    change_summary = Column(Text, nullable=True)
    llm_provider_used = Column(String, default="gemini")
    is_active = Column(Boolean, default=True)
    
    # Relationships
    project = relationship("Project", back_populates="schema_versions")
    user = relationship("User", foreign_keys=[created_by])