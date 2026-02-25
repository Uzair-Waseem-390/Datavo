from fastapi import APIRouter, HTTPException, Depends, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
from datetime import datetime

from core.database import get_db
from core import security
from models.user import User
from models.project import Project
from schemas import project_schema


router = APIRouter(prefix="/projects", tags=["Projects"])


@router.post("/", response_model=project_schema.ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    project_data: project_schema.ProjectCreate,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create a new project for the authenticated user.
    Initial phase is always PHASE_ELICITATION with empty structured state.
    """
    # Create new project with default values
    new_project = Project(
        user_id=current_user.user_id,
        name=project_data.name,
        description=project_data.description,
        phase=project_schema.ProjectPhase.PHASE_ELICITATION,
        structured_state=project_schema.DEFAULT_STRUCTURED_STATE.copy()  # Use copy to avoid reference issues
    )
    
    db.add(new_project)
    db.commit()
    db.refresh(new_project)
    
    return new_project


@router.get("/", response_model=project_schema.ProjectListResponse)
def get_user_projects(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    sort_by: Optional[str] = Query("created_at", regex="^(created_at|name|updated_at)$"),
    sort_desc: bool = Query(True),
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all projects for the authenticated user with pagination and sorting.
    """
    query = db.query(Project).filter(Project.user_id == current_user.user_id)
    
    # Apply sorting
    if sort_desc:
        query = query.order_by(desc(getattr(Project, sort_by)))
    else:
        query = query.order_by(getattr(Project, sort_by))
    
    # Get total count
    total = query.count()
    
    # Apply pagination
    projects = query.offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "projects": projects
    }


@router.get("/{project_id}", response_model=project_schema.ProjectDetailResponse)
def get_project_details(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get detailed project information including structured state.
    """
    project = db.query(Project).filter(
        Project.project_id == project_id,
        Project.user_id == current_user.user_id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    return project


@router.put("/{project_id}", response_model=project_schema.ProjectResponse)
def update_project(
    project_id: int,
    project_update: project_schema.ProjectUpdate,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Update project name or description.
    Note: Phase and structured_state cannot be updated through this endpoint.
    """
    project = db.query(Project).filter(
        Project.project_id == project_id,
        Project.user_id == current_user.user_id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Update only provided fields
    update_data = project_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(project, field, value)
    
    project.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(project)
    
    return project


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a project and all associated data (cascading delete).
    """
    project = db.query(Project).filter(
        Project.project_id == project_id,
        Project.user_id == current_user.user_id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    db.delete(project)
    db.commit()
    
    return None


# Admin/Backend endpoints (not for frontend use)
@router.patch("/{project_id}/phase", response_model=project_schema.ProjectResponse)
def update_project_phase(
    project_id: int,
    phase_update: project_schema.ProjectPhaseUpdate,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    [BACKEND USE ONLY] Update project phase.
    This should only be called by the backend workflow engine, not exposed to frontend directly.
    """
    # Validate phase
    if phase_update.phase not in project_schema.ProjectPhase.CHOICES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid phase. Must be one of: {', '.join(project_schema.ProjectPhase.CHOICES)}"
        )
    
    project = db.query(Project).filter(
        Project.project_id == project_id,
        Project.user_id == current_user.user_id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    project.phase = phase_update.phase
    project.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(project)
    
    return project


@router.patch("/{project_id}/structured-state", response_model=project_schema.ProjectDetailResponse)
def update_structured_state(
    project_id: int,
    state_update: dict,  # Will be validated by the workflow engine
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    [BACKEND USE ONLY] Update project structured state.
    This should only be called by the AI service, not exposed to frontend directly.
    """
    project = db.query(Project).filter(
        Project.project_id == project_id,
        Project.user_id == current_user.user_id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Merge with existing state (don't replace entirely)
    current_state = project.structured_state or {}
    current_state.update(state_update)
    project.structured_state = current_state
    project.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(project)
    
    return project


@router.get("/{project_id}/phase/next", response_model=dict)
def get_next_phase_suggestions(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get suggested next phases based on current project state.
    Useful for UI to show workflow progress.
    """
    project = db.query(Project).filter(
        Project.project_id == project_id,
        Project.user_id == current_user.user_id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Define phase transitions (from your workflow documentation)
    phase_transitions = {
        project_schema.ProjectPhase.PHASE_ELICITATION: {
            "next": project_schema.ProjectPhase.PHASE_SRS_GENERATION,
            "condition": "open_questions empty in structured_state",
            "can_transition": len(project.structured_state.get("open_questions", [])) == 0
        },
        project_schema.ProjectPhase.PHASE_SRS_GENERATION: {
            "next": project_schema.ProjectPhase.PHASE_SRS_REVIEW,
            "condition": "All SRS sections generated",
            "can_transition": False  # Will be updated when SRS module is ready
        },
        project_schema.ProjectPhase.PHASE_SRS_REVIEW: {
            "next": project_schema.ProjectPhase.PHASE_SCHEMA_PLANNING,
            "condition": "SRS approved by user",
            "can_transition": False
        },
        project_schema.ProjectPhase.PHASE_SCHEMA_PLANNING: {
            "next": project_schema.ProjectPhase.PHASE_SCHEMA_GENERATION,
            "condition": "Table list approved",
            "can_transition": False
        },
        project_schema.ProjectPhase.PHASE_SCHEMA_GENERATION: {
            "next": project_schema.ProjectPhase.PHASE_SCHEMA_REVIEW,
            "condition": "All table schemas generated",
            "can_transition": False
        },
        project_schema.ProjectPhase.PHASE_SCHEMA_REVIEW: {
            "next": project_schema.ProjectPhase.PHASE_FINALIZED,
            "condition": "Schema approved",
            "can_transition": False
        },
        project_schema.ProjectPhase.PHASE_FINALIZED: {
            "next": None,
            "condition": "Project completed",
            "can_transition": False
        }
    }
    
    current_phase_info = phase_transitions.get(project.phase, {})
    
    return {
        "current_phase": project.phase,
        "next_phase": current_phase_info.get("next"),
        "can_transition": current_phase_info.get("can_transition", False),
        "condition": current_phase_info.get("condition", ""),
        "all_phases": project_schema.ProjectPhase.CHOICES,
        "phase_index": project_schema.ProjectPhase.CHOICES.index(project.phase) if project.phase in project_schema.ProjectPhase.CHOICES else -1
    }