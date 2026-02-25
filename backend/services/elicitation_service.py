from sqlalchemy.orm import Session
from datetime import datetime
from typing import Dict, Any, Tuple
import traceback

from models.user import User
from models.project import Project
from models.chat import ChatMessage
from schemas import project_schema, elicitation_schema
from ai_agent.ai_main import ai_services


class ElicitationService:
    """Service for handling requirement elicitation workflow"""
    
    # Daily quota (can be moved to settings later)
    DAILY_QUOTA = 50  # Example: 50 messages per day
    
    @staticmethod
    def get_daily_usage(user_id: int, db: Session) -> int:
        """Get number of AI calls made by user today"""
        today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        
        # Count assistant messages (AI responses) created today
        usage = db.query(ChatMessage).filter(
            ChatMessage.user_id == user_id,
            ChatMessage.sender == "assistant",
            ChatMessage.created_at >= today_start
        ).count()
        
        return usage
    
    @staticmethod
    def get_daily_quota_remaining(user_id: int, db: Session) -> int:
        """Get remaining quota for today"""
        usage = ElicitationService.get_daily_usage(user_id, db)
        return max(0, ElicitationService.DAILY_QUOTA - usage)
    
    @staticmethod
    def check_quota(user_id: int, db: Session) -> Tuple[bool, int]:
        """Check if user has quota remaining"""
        remaining = ElicitationService.get_daily_quota_remaining(user_id, db)
        return remaining > 0, remaining
    
    @staticmethod
    def get_greeting_message(user: User) -> str:
        """Get personalized greeting message (from DB, not AI)"""
        hour = datetime.utcnow().hour
        
        if 5 <= hour < 12:
            time_greeting = "Morning"
        elif 12 <= hour < 17:
            time_greeting = "Afternoon"
        elif 17 <= hour < 21:
            time_greeting = "Evening"
        else:
            time_greeting = "Night"
        
        return f"Hi {user.full_name}, Good {time_greeting}. Please describe your project in as much detail as possible. Include information about the actors, entities, features, and any business rules you have in mind."
    
    @staticmethod
    def store_chat_message(
        project_id: int,
        user_id: int,
        content: str,
        sender: str,
        is_question: bool = False,
        message_metadata: Dict = None,
        db: Session = None
    ) -> ChatMessage:
        """Store a chat message in the database"""
        message = ChatMessage(
            project_id=project_id,
            user_id=user_id,
            content=content,
            sender=sender,
            is_question=1 if is_question else 0,
            message_metadata=message_metadata or {}
        )
        
        db.add(message)
        db.commit()
        db.refresh(message)
        
        return message
    
    @staticmethod
    def process_elicitation_message(
        project: Project,
        user: User,
        user_message: str,
        db: Session
    ) -> elicitation_schema.ElicitationResultResponse:
        """
        Process a user message during elicitation phase:
        1. Call AI with current state and user message
        2. Update structured state
        3. Store chat messages
        4. Return response with open questions
        """
        
        print(f"Processing elicitation message for project {project.project_id}")  # Debug
        
        # Verify project is in elicitation phase
        if project.phase != project_schema.ProjectPhase.PHASE_ELICITATION:
            raise ValueError(f"Project is not in elicitation phase. Current phase: {project.phase}")
        
        # Store user message first
        ElicitationService.store_chat_message(
            project_id=project.project_id,
            user_id=user.user_id,
            content=user_message,
            sender="user",
            db=db
        )
        
        print("Calling AI service...")  # Debug
        
        # Call AI service
        ai_result = ai_services(
            user_id=user.user_id,
            project_phase="elicitation",  # This matches the key in phase_map
            user_message=user_message,
            current_structure_state=project.structured_state,
            db=db
        )
        
        print(f"AI result type: {type(ai_result)}")  # Debug
        
        # Check for AI error
        if isinstance(ai_result, dict) and "error" in ai_result:
            error_msg = ai_result.get("error", "Unknown AI error")
            print(f"AI error: {error_msg}")
            raise Exception(error_msg)
        
        # Ensure ai_result has the expected attributes
        if not hasattr(ai_result, 'updated_state'):
            print(f"AI result missing updated_state: {ai_result}")
            raise Exception("AI response missing updated_state")
        
        # Update project structured state
        project.structured_state = ai_result.updated_state
        project.updated_at = datetime.utcnow()
        db.add(project)
        
        # Prepare assistant message content
        assistant_content = ""
        if ai_result.open_questions and len(ai_result.open_questions) > 0:
            # Format questions nicely
            questions_text = "\n\n".join([f"❓ {q}" for q in ai_result.open_questions])
            assistant_content = f"I need some more information to complete the requirements:\n\n{questions_text}"
        else:
            if ai_result.is_complete:
                assistant_content = "Great! I have all the information I need. The requirement elicitation is complete. You can now proceed to SRS generation."
            else:
                assistant_content = "Thank you for the information. I've updated the requirements. Let me know when you're ready to continue or if you have more details to add."
        
        # Store assistant message
        assistant_message = ElicitationService.store_chat_message(
            project_id=project.project_id,
            user_id=user.user_id,
            content=assistant_content,
            sender="assistant",
            is_question=bool(ai_result.open_questions and len(ai_result.open_questions) > 0),
            message_metadata={
                "open_questions": ai_result.open_questions,
                "is_complete": ai_result.is_complete
            },
            db=db
        )
        
        # Check if elicitation is complete and update phase if needed
        if ai_result.is_complete:
            project.phase = project_schema.ProjectPhase.PHASE_SRS_GENERATION
            project.updated_at = datetime.utcnow()
            db.add(project)
            db.commit()
            print(f"Project phase updated to {project.phase}")  # Debug
        
        db.commit()
        db.refresh(project)
        
        # Prepare response
        return elicitation_schema.ElicitationResultResponse(
            message=assistant_content,
            open_questions=ai_result.open_questions or [],
            is_complete=ai_result.is_complete,
            current_state=project.structured_state,
            project_phase=project.phase
        )
    
    @staticmethod
    def get_elicitation_status(project: Project) -> elicitation_schema.ElicitationStatusResponse:
        """Get current status of elicitation for a project"""
        
        state = project.structured_state or {}
        open_questions = state.get("open_questions", [])
        
        # Calculate progress
        total_fields = len(project_schema.DEFAULT_STRUCTURED_STATE.keys()) - 1  # Exclude open_questions
        filled_fields = {}
        
        for field in project_schema.DEFAULT_STRUCTURED_STATE.keys():
            if field != "open_questions" and field in state and state[field]:
                filled_fields[field] = state[field]
        
        progress = int((len(filled_fields) / total_fields) * 100) if total_fields > 0 else 0
        
        return elicitation_schema.ElicitationStatusResponse(
            project_id=project.project_id,
            project_name=project.name,
            phase=project.phase,
            is_elicitation_complete=(project.phase != project_schema.ProjectPhase.PHASE_ELICITATION),
            open_questions_count=len(open_questions),
            open_questions=open_questions,
            filled_fields=filled_fields,
            progress_percentage=progress
        )
