from sqlalchemy.orm import Session
from models.project import Project
from schemas import project_schema
from datetime import datetime


class ProjectService:
    """Utility service for project operations"""
    
    @staticmethod
    def reset_to_phase(project: Project, phase: str, db: Session) -> Project:
        """
        Reset project to a specific phase (useful for debugging or rollbacks)
        """
        if phase not in project_schema.ProjectPhase.CHOICES:
            raise ValueError(f"Invalid phase: {phase}")
        
        project.phase = phase
        project.updated_at = datetime.utcnow()
        
        # If resetting to elicitation, clear structured state
        if phase == project_schema.ProjectPhase.PHASE_ELICITATION:
            project.structured_state = project_schema.DEFAULT_STRUCTURED_STATE.copy()
        
        db.commit()
        db.refresh(project)
        return project
    
    @staticmethod
    def is_phase_complete(project: Project, phase: str) -> bool:
        """
        Check if a specific phase is complete based on project state
        """
        if phase == project_schema.ProjectPhase.PHASE_ELICITATION:
            # Elicitation is complete when open_questions is empty
            return len(project.structured_state.get("open_questions", [])) == 0
        
        # Add more phase completion checks as we implement them
        return False
    
    @staticmethod
    def get_phase_progress(project: Project) -> dict:
        """
        Get progress information for current phase
        """
        progress = {
            "phase": project.phase,
            "percentage": 0,
            "details": {}
        }
        
        if project.phase == project_schema.ProjectPhase.PHASE_ELICITATION:
            open_questions = project.structured_state.get("open_questions", [])
            total_fields = len(project_schema.DEFAULT_STRUCTURED_STATE.keys()) - 1  # Exclude open_questions
            filled_fields = sum(1 for k, v in project.structured_state.items() 
                              if k != "open_questions" and v)
            
            progress["percentage"] = min(100, int((filled_fields / total_fields) * 100))
            progress["details"] = {
                "open_questions_count": len(open_questions),
                "filled_fields": filled_fields,
                "total_fields": total_fields
            }
        
        return progress