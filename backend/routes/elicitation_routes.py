from fastapi import APIRouter, HTTPException, Depends, status, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime

from core.database import get_db
from core import security
from models.user import User
from models.project import Project
from schemas import elicitation_schema, project_schema
from services.elicitation_service import ElicitationService


router = APIRouter(prefix="/projects/{project_id}/elicitation", tags=["Elicitation"])


@router.get("/start", response_model=elicitation_schema.GreetingResponse)
def start_elicitation(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Start the elicitation phase for a project.
    Returns a greeting message (from DB, not AI) and quota information.
    """
    # Verify project belongs to user and is in correct phase
    project = db.query(Project).filter(
        Project.project_id == project_id,
        Project.user_id == current_user.user_id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Check if project is in elicitation phase
    if project.phase != project_schema.ProjectPhase.PHASE_ELICITATION:
        # If project is past elicitation, return current status
        return {
            "message": f"Project is already in {project.phase} phase. Elicitation is complete.",
            "type": "info",
            "daily_quota_remaining": 0
        }
    
    # Get daily quota remaining
    has_quota, remaining = ElicitationService.check_quota(current_user.user_id, db)
    
    # Get greeting message
    greeting = ElicitationService.get_greeting_message(current_user)
    
    return {
        "message": greeting,
        "type": "greeting",
        "daily_quota_remaining": remaining
    }


@router.post("/message", response_model=elicitation_schema.ElicitationResultResponse)
def send_elicitation_message(
    project_id: int,
    request: elicitation_schema.ElicitationMessageRequest,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Send a message during elicitation phase.
    Processes the message through AI and returns updated state with questions.
    """
    print(f"Received message for project {project_id}: {request.message[:50]}...")  # Debug
    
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
    
    # Check if project is in elicitation phase
    if project.phase != project_schema.ProjectPhase.PHASE_ELICITATION:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot send elicitation message. Project is in {project.phase} phase."
        )
    
    # Check daily quota
    has_quota, remaining = ElicitationService.check_quota(current_user.user_id, db)
    if not has_quota:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Daily quota exceeded. You have used {ElicitationService.DAILY_QUOTA} AI calls today. Please try again tomorrow."
        )
    
    try:
        print("Calling ElicitationService.process_elicitation_message...")  # Debug
        
        # Process the message
        result = ElicitationService.process_elicitation_message(
            project=project,
            user=current_user,
            user_message=request.message,
            db=db
        )
        
        print(f"Elicitation result: is_complete={result.is_complete}, questions={len(result.open_questions)}")  # Debug
        return result
        
    except Exception as e:
        print(f"Elicitation error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing message: {str(e)}"
        )


# ... rest of the routes remain the same ...

@router.get("/status", response_model=elicitation_schema.ElicitationStatusResponse)
def get_elicitation_status(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get the current status of elicitation for a project.
    Shows progress, open questions, and filled fields.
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
    
    return ElicitationService.get_elicitation_status(project)


@router.post("/complete", response_model=dict)
def force_complete_elicitation(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    [BACKEND USE ONLY] Force complete elicitation and move to next phase.
    This is for testing/debugging purposes.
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
    
    # Force phase change
    project.phase = project_schema.ProjectPhase.PHASE_SRS_GENERATION
    project.updated_at = datetime.utcnow()
    
    # Add a system message to chat
    from services.elicitation_service import ElicitationService
    ElicitationService.store_chat_message(
        project_id=project_id,
        user_id=current_user.user_id,
        content="✅ Elicitation phase manually completed. You can now proceed to SRS generation.",
        sender="assistant",
        is_question=False,
        message_metadata={"manual_complete": True},
        db=db
    )
    
    db.commit()
    
    return {
        "message": "Elicitation phase completed manually",
        "new_phase": project.phase
    }


@router.get("/quota", response_model=dict)
def check_quota(
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Check daily quota usage for the current user.
    """
    from services.elicitation_service import ElicitationService
    
    usage = ElicitationService.get_daily_usage(current_user.user_id, db)
    remaining = ElicitationService.get_daily_quota_remaining(current_user.user_id, db)
    
    return {
        "daily_quota": ElicitationService.DAILY_QUOTA,
        "used_today": usage,
        "remaining": remaining,
        "has_quota": remaining > 0
    }