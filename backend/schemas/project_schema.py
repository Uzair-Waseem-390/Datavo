from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List, Dict, Any


# Enum-like class for project phases (matches your documentation)
class ProjectPhase:
    PHASE_ELICITATION = "PHASE_ELICITATION"
    PHASE_SRS_GENERATION = "PHASE_SRS_GENERATION"
    PHASE_SRS_REVIEW = "PHASE_SRS_REVIEW"
    PHASE_SCHEMA_PLANNING = "PHASE_SCHEMA_PLANNING"
    PHASE_SCHEMA_GENERATION = "PHASE_SCHEMA_GENERATION"
    PHASE_SCHEMA_REVIEW = "PHASE_SCHEMA_REVIEW"
    PHASE_FINALIZED = "PHASE_FINALIZED"

    CHOICES = [
        PHASE_ELICITATION,
        PHASE_SRS_GENERATION,
        PHASE_SRS_REVIEW,
        PHASE_SCHEMA_PLANNING,
        PHASE_SCHEMA_GENERATION,
        PHASE_SCHEMA_REVIEW,
        PHASE_FINALIZED
    ]


# Default structured state template (from your documentation)
DEFAULT_STRUCTURED_STATE = {
    "project_name": "",
    "actors": [],
    "entities": [],
    "features": [],
    "business_rules": [],
    "constraints": [],
    "non_functional_requirements": [],
    "assumptions": [],
    "open_questions": []
}


# Base Project Schema
class ProjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)


# Schema for creating a new project
class ProjectCreate(ProjectBase):
    pass


# Schema for updating a project
class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)


# Schema for project response (without structured_state)
class ProjectResponse(ProjectBase):
    project_id: int
    user_id: int
    phase: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Schema for detailed project response (with structured_state)
class ProjectDetailResponse(ProjectResponse):
    structured_state: Dict[str, Any]

    class Config:
        from_attributes = True


# Schema for project list response
class ProjectListResponse(BaseModel):
    total: int
    projects: List[ProjectResponse]


# Schema for updating project phase (backend only, not exposed to frontend directly)
class ProjectPhaseUpdate(BaseModel):
    phase: str

    class Config:
        from_attributes = True