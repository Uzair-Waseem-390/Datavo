from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional, Dict, Any


# Predefined SRS sections (from your documentation)
SRS_SECTIONS = [
    {"name": "Introduction", "order": 1, "description": "Project purpose, scope, and definitions"},
    {"name": "System Overview", "order": 2, "description": "High-level system description and context"},
    {"name": "Actors", "order": 3, "description": "System users and external systems"},
    {"name": "Functional Requirements", "order": 4, "description": "Core functionality and features"},
    {"name": "Non-Functional Requirements", "order": 5, "description": "Performance, security, usability"},
    {"name": "Data Requirements", "order": 6, "description": "Data entities and relationships"},
    {"name": "Constraints", "order": 7, "description": "Technical and business constraints"},
    {"name": "Edge Cases", "order": 8, "description": "Error scenarios and boundary conditions"}
]

# For quick lookup
SRS_SECTION_NAMES = [s["name"] for s in SRS_SECTIONS]


# Schema for a single SRS section
class SRSSectionBase(BaseModel):
    section_name: str
    content: str
    section_order: int


class SRSSectionCreate(SRSSectionBase):
    version_id: int


class SRSSectionResponse(SRSSectionBase):
    section_id: int
    version_id: int
    revision_count: int
    last_updated_at: datetime

    class Config:
        from_attributes = True


# Schema for SRS Version
class SRSVersionBase(BaseModel):
    version_number: int
    change_summary: Optional[str] = None


class SRSVersionCreate(SRSVersionBase):
    project_id: int
    created_by: int
    llm_provider_used: str = "gemini"


class SRSVersionResponse(SRSVersionBase):
    version_id: int
    project_id: int
    created_at: datetime
    created_by: int
    llm_provider_used: str
    is_active: bool
    sections: List[SRSSectionResponse] = []

    class Config:
        from_attributes = True


# Schema for generating a section
class SRSSectionGenerateRequest(BaseModel):
    section_name: str = Field(..., description="Name of the section to generate")


# Schema for section revision request
class SRSRevisionRequest(BaseModel):
    section_name: str = Field(..., description="Name of the section to revise")
    change_request: str = Field(..., min_length=1, max_length=2000, description="Description of the change needed")


# Schema for SRS assembly (for PDF/HTML)
class SRSAssemblyResponse(BaseModel):
    project_id: int
    project_name: str
    version_number: int
    sections: List[SRSSectionResponse]
    generated_at: datetime


# Schema for SRS generation progress
class SRSProgressResponse(BaseModel):
    project_id: int
    project_phase: str
    total_sections: int
    generated_sections: List[str]
    remaining_sections: List[str]
    is_complete: bool
    current_version: Optional[int] = None
    active_version_id: Optional[int] = None


# Schema for SRS list response
class SRSVersionListResponse(BaseModel):
    project_id: int
    versions: List[SRSVersionResponse]
    total: int