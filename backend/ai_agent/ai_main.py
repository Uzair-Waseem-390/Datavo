from agents import Runner, set_tracing_disabled, Agent
from agents import AsyncOpenAI, OpenAIChatCompletionsModel

import prompts
import output_agent

from core.configs import base_url
from core.security import decrypt_api_key
from models.user import User

set_tracing_disabled(True)




def get_llm_model(user: User):
    """
    Builds Gemini model instance using user's encrypted API key
    """
    decrypted_key = decrypt_api_key(user.gemini_api_key)

    client = AsyncOpenAI(
        api_key=decrypted_key,
        base_url=base_url
    )

    model = OpenAIChatCompletionsModel(
        openai_client=client,
        model="gemini-2.5-flash"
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




def ai_services(
    user_id: int,
    project_phase: str,
    user_message: str,
    current_structure_state: dict | None = None,
):
    """
    Main AI execution service
    """

    try:
        # -------------------------------------------------
        # 1️⃣ Fetch User
        # -------------------------------------------------
        user = User.get_by_id(user_id)
        if not user:
            return {"error": "User not found"}

        # -------------------------------------------------
        # 2️⃣ Get Phase Configuration
        # -------------------------------------------------
        phase_config = get_phase_config(project_phase)

        # -------------------------------------------------
        # 3️⃣ Build LLM Model
        # -------------------------------------------------
        model = get_llm_model(user)

        # -------------------------------------------------
        # 4️⃣ Build Agent
        # -------------------------------------------------
        agent = Agent(
            name=phase_config["agent_name"],
            instructions=phase_config["prompt"],
            model=model,
            output_type=phase_config["output_schema"],
        )

        # -------------------------------------------------
        # 5️⃣ Prepare Input
        # -------------------------------------------------
        runner_input = f"""
User Message:
{user_message}

Current Structure State:
{current_structure_state or {}}
"""

        # -------------------------------------------------
        # 6️⃣ Execute Agent
        # -------------------------------------------------
        result = Runner.run_sync(
            starting_agent=agent,
            input=runner_input,
        )

        # -------------------------------------------------
        # 7️⃣ Return Structured Output
        # -------------------------------------------------
        return result.final_output

    except Exception as e:
        print(f"AI Service Error: {e}")
        return {
            "error": "An error occurred while processing your request."
        }




















# from agents import Runner, set_tracing_disabled, Agent
# import prompts
# import output_agent
# from agents import AsyncOpenAI, OpenAIChatCompletionsModel
# from core.configs import base_url
# from core.security import decrypt_api_key
# from models.user import User
# import output_agent

# set_tracing_disabled(True)


 




# def ai_services(user_id, project_phase, user_message, current_structure_state):
    
#     user = User.get_by_id(user_id)
#     gemini_api_key = decrypt_api_key(user.gemini_api_key)

#     gemini_clint = AsyncOpenAI(api_key=gemini_api_key, base_url=base_url)

#     gemini_model1 = OpenAIChatCompletionsModel(openai_client=gemini_clint, model="gemini-2.5-flash")

#     gemini_model2 = OpenAIChatCompletionsModel(openai_client=gemini_clint, model="gemini-2.5-flash-lite")

#     agent = Agent(
#         name = agent_name,
#         instructions=input_prompt,
#         model=gemini_model1,
#         output_type=agent_output
#     )

#     try:
#         res = Runner.run_sync(
#             starting_agent=agent,
#             input=f"User Message: {runner_input}\n\nCurrent Structure State: {structure_state}",
#         )
#     except Exception as e:
#         print(f"Error during agent execution: {e}")
#         return {"error": "An error occurred while processing your request. Please try again later."}
        
#     print("Final Result:", res.final_output)

#     open_questions = res.final_output.get("open_questions", [])
#     updated_state = res.final_output.get("updated_state", {})
#     is_complete = res.final_output.get("is_complete", False)

#     print("Open Questions:", open_questions)
#     print("Updated State:", updated_state)
#     print("Is Complete:", is_complete)

#     if project_phase == "elicitation":
#         input_prompt = prompts.elicitation_prompt
#         agent_name = "elicitation_agent"
#         agent_output = output_agent.elicitation_output
#         structure_state = current_structure_state
#         runner_input = user_message



