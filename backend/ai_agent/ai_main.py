from agents import Runner, set_tracing_disabled, Agent, AgentOutputSchema
from agents import AsyncOpenAI, OpenAIChatCompletionsModel
from sqlalchemy.orm import Session
import time
from typing import Optional, Dict, Any

from . import prompts
from . import output_agent

from core.configs import settings
from core.security import decrypt_api_key
from models.user import User

set_tracing_disabled(True)


# Model configuration with fallback options
MODEL_CONFIGS = [
    {
        "name": "gemini-2.5-flash",
        "display_name": "Gemini 2.5 Flash",
        "priority": 1,  # Higher priority = try first
        "retry_delay": 60,  # Seconds to wait if this model fails (for quota reset)
    },
    {
        "name": "gemini-2.5-flash-lite",
        "display_name": "Gemini 2.5 Flash-Lite",
        "priority": 2,  # Lower priority = fallback
        "retry_delay": 30,  # Shorter wait for fallback
    },
    # You can add more models here in the future
    # {
    #     "name": "gemini-1.5-pro",
    #     "display_name": "Gemini 1.5 Pro",
    #     "priority": 3,
    #     "retry_delay": 30,
    # },
]

# Sort models by priority (highest first)
MODEL_CONFIGS.sort(key=lambda x: x["priority"])


class ModelManager:
    """Manages model selection and fallback logic"""
    
    def __init__(self, user: User):
        self.user = user
        self.decrypted_key = decrypt_api_key(user.gemini_api_key)
        self.failed_models = {}  # model_name -> timestamp when it can be retried
    
    def get_client(self):
        """Create AsyncOpenAI client with user's API key"""
        return AsyncOpenAI(
            api_key=self.decrypted_key,
            base_url=settings.base_url
        )
    
    def is_model_available(self, model_name: str) -> bool:
        """Check if a model is available (not in failed state or retry time passed)"""
        if model_name not in self.failed_models:
            return True
        
        retry_after = self.failed_models[model_name]
        if time.time() >= retry_after:
            # Retry time passed, remove from failed list
            del self.failed_models[model_name]
            return True
        
        return False
    
    def mark_model_failed(self, model_name: str, retry_delay: int):
        """Mark a model as failed and set when it can be retried"""
        self.failed_models[model_name] = time.time() + retry_delay
        print(f"Model {model_name} marked as failed. Will retry after {retry_delay} seconds.")
    
    def get_available_models(self):
        """Get list of available models sorted by priority"""
        available = []
        for config in MODEL_CONFIGS:
            if self.is_model_available(config["name"]):
                available.append(config)
        return available
    
    def get_best_available_model(self) -> Optional[Dict[str, Any]]:
        """Get the best available model based on priority and availability"""
        available = self.get_available_models()
        return available[0] if available else None


def get_llm_model(user: User, model_name: str):
    """
    Builds Gemini model instance using user's encrypted API key
    """
    decrypted_key = decrypt_api_key(user.gemini_api_key)

    client = AsyncOpenAI(
        api_key=decrypted_key,
        base_url=settings.base_url
    )

    model = OpenAIChatCompletionsModel(
        openai_client=client,
        model=model_name
    )

    return model


def get_phase_config(project_phase: str):
    """
    Returns prompt, agent name, and output schema
    based on current project phase
    """

    phase_map = {

        # 1️⃣ Requirement Elicitation
        "elicitation": {
            "agent_name": "elicitation_agent",
            "prompt": prompts.elicitation_prompt,
            "output_schema": output_agent.ElicitationOutput,
        },

        # 2️⃣ SRS Section Generation
        "srs_generation": {
            "agent_name": "srs_section_agent",
            "prompt": prompts.srs_prompt,
            "output_schema": output_agent.SRSSectionOutput,
        },

        # 3️⃣ SRS Revision
        "srs_revision": {
            "agent_name": "srs_revision_agent",
            "prompt": prompts.srs_revision_prompt,
            "output_schema": output_agent.SRSRevisionOutput,
        },

        # 4️⃣ Table List Generation
        "table_list": {
            "agent_name": "table_list_agent",
            "prompt": prompts.table_list_prompt,
            "output_schema": output_agent.TableListOutput,
        },

        # 5️⃣ Table Schema Generation
        "table_schema": {
            "agent_name": "table_schema_agent",
            "prompt": prompts.table_schema_prompt,
            "output_schema": output_agent.TableSchemaOutput,
        },

        # 6️⃣ Table Schema Revision
        "table_revision": {
            "agent_name": "table_revision_agent",
            "prompt": prompts.table_schema_revision_prompt,
            "output_schema": output_agent.TableRevisionOutput,
        },
    }

    if project_phase not in phase_map:
        raise ValueError(f"Invalid project phase: {project_phase}")

    return phase_map[project_phase]


def is_quota_error(error: Exception) -> bool:
    """Check if the error is a quota/rate limit error"""
    error_str = str(error).lower()
    quota_indicators = [
        "429",
        "quota",
        "rate limit",
        "resource exhausted",
        "too many requests",
        "exceeded your current quota"
    ]
    return any(indicator in error_str for indicator in quota_indicators)


def ai_services(
    user_id: int,
    project_phase: str,
    user_message: str,
    current_structure_state: dict | None = None,
    db: Session = None,
    retry_count: int = 0,
    max_retries: int = 3
):
    """
    Main AI execution service with automatic model fallback
    """
    from core.database import SessionLocal
    
    # Create DB session if not provided
    if not db:
        db = SessionLocal()
    
    try:
        # -------------------------------------------------
        # 1️⃣ Fetch User
        # -------------------------------------------------
        user = User.get_by_id(user_id, db)
        if not user:
            return {"error": "User not found"}

        # -------------------------------------------------
        # 2️⃣ Get Phase Configuration
        # -------------------------------------------------
        phase_config = get_phase_config(project_phase)

        # -------------------------------------------------
        # 3️⃣ Initialize Model Manager
        # -------------------------------------------------
        model_manager = ModelManager(user)
        
        # Get best available model
        model_config = model_manager.get_best_available_model()
        if not model_config:
            return {
                "error": "No AI models are currently available. All models have hit rate limits. Please try again later."
            }
        
        print(f"Attempting to use model: {model_config['display_name']} ({model_config['name']})")

        # -------------------------------------------------
        # 4️⃣ Build LLM Model
        # -------------------------------------------------
        model = get_llm_model(user, model_config["name"])

        # -------------------------------------------------
        # 5️⃣ Create AgentOutputSchema with strict_json_schema=False
        # -------------------------------------------------
        output_schema = AgentOutputSchema(
            phase_config["output_schema"],
            strict_json_schema=False
        )

        # -------------------------------------------------
        # 6️⃣ Build Agent
        # -------------------------------------------------
        agent = Agent(
            name=phase_config["agent_name"],
            instructions=phase_config["prompt"],
            model=model,
            output_type=output_schema,
        )

        # -------------------------------------------------
        # 7️⃣ Prepare Input
        # -------------------------------------------------
        runner_input = f"""
User Message:
{user_message}

Current Structure State:
{current_structure_state or {}}
"""

        # -------------------------------------------------
        # 8️⃣ Execute Agent
        # -------------------------------------------------
        print(f"Executing agent for phase: {project_phase} with model: {model_config['name']}")
        result = Runner.run_sync(
            starting_agent=agent,
            input=runner_input,
        )
        
        print(f"Agent execution completed with model: {model_config['name']}")
        print(f"Result type: {type(result.final_output)}")

        # -------------------------------------------------
        # 9️⃣ Return Structured Output
        # -------------------------------------------------
        return result.final_output

    except Exception as e:
        print(f"AI Service Error with model {model_config['name'] if 'model_config' in locals() else 'unknown'}: {e}")
        
        # Check if it's a quota error and we have model_config
        if 'model_config' in locals() and is_quota_error(e) and retry_count < max_retries:
            print(f"Quota error detected. Attempting fallback... (Attempt {retry_count + 1}/{max_retries})")
            
            # Mark current model as failed
            if 'model_manager' in locals() and 'model_config' in locals():
                model_manager.mark_model_failed(
                    model_config["name"], 
                    model_config.get("retry_delay", 60)
                )
                
                # Try again with next available model
                return ai_services(
                    user_id=user_id,
                    project_phase=project_phase,
                    user_message=user_message,
                    current_structure_state=current_structure_state,
                    db=db,
                    retry_count=retry_count + 1,
                    max_retries=max_retries
                )
        
        # If we've exhausted retries or it's not a quota error
        error_msg = f"An error occurred while processing your request: {str(e)}"
        print(f"Final error after {retry_count} retries: {error_msg}")
        return {"error": error_msg}



# from agents import Runner, set_tracing_disabled, Agent, AgentOutputSchema
# from agents import AsyncOpenAI, OpenAIChatCompletionsModel
# from sqlalchemy.orm import Session

# from . import prompts
# from . import output_agent

# from core.configs import settings
# from core.security import decrypt_api_key
# from models.user import User

# set_tracing_disabled(True)


# def get_llm_model(user: User):
#     """
#     Builds Gemini model instance using user's encrypted API key
#     """
#     decrypted_key = decrypt_api_key(user.gemini_api_key)

#     client = AsyncOpenAI(
#         api_key=decrypted_key,
#         base_url=settings.base_url
#     )

#     model = OpenAIChatCompletionsModel(
#         openai_client=client,
#         model="gemini-2.5-flash"
#     )

#     return model


# def get_phase_config(project_phase: str):
#     """
#     Returns prompt, agent name, and output schema
#     based on current project phase
#     """

#     phase_map = {

#         # 1️⃣ Requirement Elicitation
#         "elicitation": {
#             "agent_name": "elicitation_agent",
#             "prompt": prompts.elicitation_prompt,
#             "output_schema": output_agent.ElicitationOutput,
#         },

#         # 2️⃣ SRS Section Generation
#         "srs_generation": {
#             "agent_name": "srs_section_agent",
#             "prompt": prompts.srs_prompt,
#             "output_schema": output_agent.SRSSectionOutput,
#         },

#         # 3️⃣ SRS Revision
#         "srs_revision": {
#             "agent_name": "srs_revision_agent",
#             "prompt": prompts.srs_revision_prompt,
#             "output_schema": output_agent.SRSRevisionOutput,
#         },

#         # 4️⃣ Table List Generation
#         "table_list": {
#             "agent_name": "table_list_agent",
#             "prompt": prompts.table_list_prompt,
#             "output_schema": output_agent.TableListOutput,
#         },

#         # 5️⃣ Table Schema Generation
#         "table_schema": {
#             "agent_name": "table_schema_agent",
#             "prompt": prompts.table_schema_prompt,
#             "output_schema": output_agent.TableSchemaOutput,
#         },

#         # 6️⃣ Table Schema Revision
#         "table_revision": {
#             "agent_name": "table_revision_agent",
#             "prompt": prompts.table_schema_revision_prompt,
#             "output_schema": output_agent.TableRevisionOutput,
#         },
#     }

#     if project_phase not in phase_map:
#         raise ValueError(f"Invalid project phase: {project_phase}")

#     return phase_map[project_phase]


# def ai_services(
#     user_id: int,
#     project_phase: str,
#     user_message: str,
#     current_structure_state: dict | None = None,
#     db: Session = None
# ):
#     """
#     Main AI execution service
#     """

#     try:
#         # -------------------------------------------------
#         # 1️⃣ Fetch User
#         # -------------------------------------------------
#         from core.database import SessionLocal
#         if not db:
#             db = SessionLocal()
        
#         user = User.get_by_id(user_id, db)
#         if not user:
#             return {"error": "User not found"}

#         # -------------------------------------------------
#         # 2️⃣ Get Phase Configuration
#         # -------------------------------------------------
#         phase_config = get_phase_config(project_phase)

#         # -------------------------------------------------
#         # 3️⃣ Build LLM Model
#         # -------------------------------------------------
#         model = get_llm_model(user)

#         # -------------------------------------------------
#         # 4️⃣ Create AgentOutputSchema with strict_json_schema=False
#         # -------------------------------------------------
#         # Wrap the output schema to disable strict JSON schema
#         output_schema = AgentOutputSchema(
#             phase_config["output_schema"],
#             strict_json_schema=False
#         )

#         # -------------------------------------------------
#         # 5️⃣ Build Agent
#         # -------------------------------------------------
#         agent = Agent(
#             name=phase_config["agent_name"],
#             instructions=phase_config["prompt"],
#             model=model,
#             output_type=output_schema,  # Use wrapped schema
#         )

#         # -------------------------------------------------
#         # 6️⃣ Prepare Input
#         # -------------------------------------------------
#         runner_input = f"""
# User Message:
# {user_message}

# Current Structure State:
# {current_structure_state or {}}
# """

#         # -------------------------------------------------
#         # 7️⃣ Execute Agent
#         # -------------------------------------------------
#         result = Runner.run_sync(
#             starting_agent=agent,
#             input=runner_input,
#         )

#         # -------------------------------------------------
#         # 8️⃣ Return Structured Output
#         # -------------------------------------------------
#         print(f"Agent execution completed")  # Debug
#         print(f"Result type: {type(result.final_output)}")  # Debug
#         return result.final_output


#     except Exception as e:
#         print(f"AI Service Error: {e}")
#         return {
#             "error": f"An error occurred while processing your request: {str(e)}"
#         }


