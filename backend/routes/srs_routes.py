from fastapi import APIRouter, HTTPException, Depends, status, Query, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from core.database import get_db
from core import security
from models.user import User
from models.project import Project
from models.srs import SRSVersion, SRSSection
from schemas import srs_schema, project_schema
from services.srs_service import SRSService
from services.elicitation_service import ElicitationService


router = APIRouter(prefix="/projects/{project_id}/srs", tags=["SRS"])


@router.get("/status", response_model=srs_schema.SRSProgressResponse)
def get_srs_status(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get the current status of SRS generation for a project.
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
    
    return SRSService.get_srs_progress(project, db)


@router.post("/generate-all", response_model=List[srs_schema.SRSSectionResponse])
def generate_all_sections(
    project_id: int,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate all SRS sections (one by one).
    This may take some time as it makes multiple AI calls.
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
    
    # Check if project is in correct phase
    if project.phase not in [project_schema.ProjectPhase.PHASE_SRS_GENERATION, 
                              project_schema.ProjectPhase.PHASE_SRS_REVIEW]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot generate SRS. Project is in {project.phase} phase."
        )
    
    # Check quota
    has_quota, remaining = ElicitationService.check_quota(current_user.user_id, db)
    if not has_quota:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Daily quota exceeded. Please try again tomorrow."
        )
    
    try:
        # Generate all sections
        sections = SRSService.generate_all_sections(project, current_user, db)
        
        # Update project phase if all sections generated
        progress = SRSService.get_srs_progress(project, db)
        if progress.is_complete and project.phase == project_schema.ProjectPhase.PHASE_SRS_GENERATION:
            project.phase = project_schema.ProjectPhase.PHASE_SRS_REVIEW
            project.updated_at = datetime.utcnow()
            db.add(project)
            db.commit()
        
        return sections
        
    except Exception as e:
        print(f"SRS generation error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating SRS: {str(e)}"
        )


@router.post("/generate-section", response_model=srs_schema.SRSSectionResponse)
def generate_section(
    project_id: int,
    request: srs_schema.SRSSectionGenerateRequest,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate a single SRS section.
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
    
    # Validate section name
    if request.section_name not in srs_schema.SRS_SECTION_NAMES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid section name. Must be one of: {', '.join(srs_schema.SRS_SECTION_NAMES)}"
        )
    
    # Check quota
    has_quota, remaining = ElicitationService.check_quota(current_user.user_id, db)
    if not has_quota:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Daily quota exceeded. Please try again tomorrow."
        )
    
    try:
        # Get section order
        section_order = next((s["order"] for s in srs_schema.SRS_SECTIONS if s["name"] == request.section_name), 1)
        
        # Generate section
        section = SRSService.generate_section(
            project=project,
            section_name=request.section_name,
            section_order=section_order,
            user=current_user,
            db=db
        )
        
        return section
        
    except Exception as e:
        print(f"Section generation error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating section: {str(e)}"
        )


@router.get("/sections", response_model=List[srs_schema.SRSSectionResponse])
def get_all_sections(
    project_id: int,
    version_id: Optional[int] = Query(None, description="Specific version ID, or active if not specified"),
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all SRS sections (active version or specific version).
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
    
    if version_id:
        # Get specific version
        version = db.query(SRSVersion).filter(
            SRSVersion.version_id == version_id,
            SRSVersion.project_id == project_id
        ).first()
        
        if not version:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Version not found"
            )
    else:
        # Get active version
        version = SRSService.get_or_create_active_version(project, db)
    
    sections = db.query(SRSSection).filter(
        SRSSection.version_id == version.version_id
    ).order_by(SRSSection.section_order).all()
    
    return sections


@router.get("/sections/{section_name}", response_model=srs_schema.SRSSectionResponse)
def get_section(
    project_id: int,
    section_name: str,
    version_id: Optional[int] = Query(None, description="Specific version ID, or active if not specified"),
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get a specific SRS section.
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
    
    if section_name not in srs_schema.SRS_SECTION_NAMES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid section name"
        )
    
    if version_id:
        # Get specific version
        version = db.query(SRSVersion).filter(
            SRSVersion.version_id == version_id,
            SRSVersion.project_id == project_id
        ).first()
        
        if not version:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Version not found"
            )
    else:
        # Get active version
        version = SRSService.get_or_create_active_version(project, db)
    
    section = db.query(SRSSection).filter(
        SRSSection.version_id == version.version_id,
        SRSSection.section_name == section_name
    ).first()
    
    if not section:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Section '{section_name}' not found in this version"
        )
    
    return section


@router.post("/revise", response_model=srs_schema.SRSSectionResponse)
def revise_section(
    project_id: int,
    request: srs_schema.SRSRevisionRequest,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Revise a specific SRS section based on user feedback.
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
    
    # Check if project is in review phase
    if project.phase != project_schema.ProjectPhase.PHASE_SRS_REVIEW:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot revise. Project is in {project.phase} phase."
        )
    
    # Validate section name
    if request.section_name not in srs_schema.SRS_SECTION_NAMES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid section name"
        )
    
    # Check quota
    has_quota, remaining = ElicitationService.check_quota(current_user.user_id, db)
    if not has_quota:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Daily quota exceeded. Please try again tomorrow."
        )
    
    try:
        # Revise section
        updated_section = SRSService.revise_section(
            project=project,
            section_name=request.section_name,
            change_request=request.change_request,
            user=current_user,
            db=db
        )
        
        return updated_section
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        print(f"Revision error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error revising section: {str(e)}"
        )


@router.post("/approve", response_model=dict)
def approve_srs(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Approve the SRS and move to schema planning phase.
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
    
    # Check if project is in review phase
    if project.phase != project_schema.ProjectPhase.PHASE_SRS_REVIEW:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot approve. Project is in {project.phase} phase."
        )
    
    # Check if all sections are generated
    progress = SRSService.get_srs_progress(project, db)
    if not progress.is_complete:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot approve. Missing sections: {', '.join(progress.remaining_sections)}"
        )
    
    # Approve SRS
    SRSService.approve_srs(project, db)
    
    # Add system message to chat
    from services.elicitation_service import ElicitationService
    ElicitationService.store_chat_message(
        project_id=project_id,
        user_id=current_user.user_id,
        content="✅ SRS has been approved. Moving to Schema Planning phase.",
        sender="assistant",
        is_question=False,
        message_metadata={"phase_change": True, "new_phase": project_schema.ProjectPhase.PHASE_SCHEMA_PLANNING},
        db=db
    )
    
    return {
        "message": "SRS approved successfully",
        "new_phase": project.phase
    }


@router.get("/assemble", response_model=srs_schema.SRSAssemblyResponse)
def assemble_srs(
    project_id: int,
    version_id: Optional[int] = Query(None, description="Specific version ID, or active if not specified"),
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Assemble all sections into a complete SRS document.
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
    
    if version_id:
        # Check if version exists
        version = db.query(SRSVersion).filter(
            SRSVersion.version_id == version_id,
            SRSVersion.project_id == project_id
        ).first()
        
        if not version:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Version not found"
            )
    
    return SRSService.assemble_srs(project, db)


@router.get("/versions", response_model=srs_schema.SRSVersionListResponse)
def get_version_history(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all versions of SRS for a project.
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
    
    return SRSService.get_version_history(project, db)


@router.get("/versions/{version_id}", response_model=srs_schema.SRSVersionResponse)
def get_version(
    project_id: int,
    version_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get a specific SRS version with all its sections.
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
    
    version = db.query(SRSVersion).filter(
        SRSVersion.version_id == version_id,
        SRSVersion.project_id == project_id
    ).first()
    
    if not version:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Version not found"
        )
    
    # Load sections
    version.sections = db.query(SRSSection).filter(
        SRSSection.version_id == version.version_id
    ).order_by(SRSSection.section_order).all()
    
    return version


@router.post("/versions/rollback/{version_id}", response_model=srs_schema.SRSVersionResponse)
def rollback_to_version(
    project_id: int,
    version_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Rollback to a previous version (creates a new version with old content).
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
    
    try:
        new_version = SRSService.rollback_to_version(project, version_id, current_user, db)
        
        # Add system message to chat
        from services.elicitation_service import ElicitationService
        ElicitationService.store_chat_message(
            project_id=project_id,
            user_id=current_user.user_id,
            content=f"🔄 Rolled back to version {new_version.version_number}",
            sender="assistant",
            is_question=False,
            message_metadata={"rollback": True, "version": new_version.version_number},
            db=db
        )
        
        return new_version
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        print(f"Rollback error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error rolling back: {str(e)}"
        )


@router.post("/restart", response_model=dict)
def restart_srs_generation(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    [BACKEND USE ONLY] Restart SRS generation (deletes all sections, creates new version).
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
    
    # Deactivate current version
    current_active = db.query(SRSVersion).filter(
        SRSVersion.project_id == project_id,
        SRSVersion.is_active == True
    ).first()
    
    if current_active:
        current_active.is_active = False
        db.add(current_active)
    
    # Create new version
    new_version = SRSVersion(
        project_id=project_id,
        version_number=(current_active.version_number + 1) if current_active else 1,
        created_by=current_user.user_id,
        change_summary="Restarted SRS generation",
        llm_provider_used="gemini",
        is_active=True
    )
    
    db.add(new_version)
    
    # Reset project phase if needed
    if project.phase != project_schema.ProjectPhase.PHASE_SRS_GENERATION:
        project.phase = project_schema.ProjectPhase.PHASE_SRS_GENERATION
        project.updated_at = datetime.utcnow()
        db.add(project)
    
    db.commit()
    
    return {
        "message": "SRS generation restarted",
        "new_version": new_version.version_number,
        "phase": project.phase
    }