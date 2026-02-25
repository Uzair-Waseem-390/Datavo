from fastapi import APIRouter, HTTPException, Depends, status, Query, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from core.database import get_db
from core import security
from models.user import User
from models.project import Project
from models.schema import SchemaPlan, Table, TableSchema, SchemaVersion
from schemas import schema_schema, project_schema
from services.schema_service import SchemaService
from services.elicitation_service import ElicitationService


router = APIRouter(prefix="/projects/{project_id}/schema", tags=["Schema"])


# ===== Table Planning Routes =====

@router.post("/plan/generate", response_model=List[schema_schema.TablePlanItem])
def generate_table_plan(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate a list of tables using AI based on requirements and SRS.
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
    if project.phase not in [project_schema.ProjectPhase.PHASE_SCHEMA_PLANNING,
                              project_schema.ProjectPhase.PHASE_SCHEMA_GENERATION,
                              project_schema.ProjectPhase.PHASE_SCHEMA_REVIEW]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot generate table plan. Project is in {project.phase} phase."
        )
    
    # Check quota
    has_quota, remaining = ElicitationService.check_quota(current_user.user_id, db)
    if not has_quota:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Daily quota exceeded. Please try again tomorrow."
        )
    
    try:
        # Generate table list
        tables = SchemaService.generate_table_list(project, current_user, db)
        return tables
        
    except Exception as e:
        print(f"Table plan generation error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating table plan: {str(e)}"
        )


@router.post("/plan/save", response_model=schema_schema.TablePlanResponse)
def save_table_plan(
    project_id: int,
    request: schema_schema.TablePlanCreate,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Save a table plan (creates new version).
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
        # Save the plan
        plan = SchemaService.save_table_plan(
            project=project,
            tables=request.tables,
            user=current_user,
            change_summary="Saved table plan",
            db=db
        )
        
        # Get tables for response
        tables = db.query(Table).filter(
            Table.plan_id == plan.plan_id
        ).order_by(Table.table_order).all()
        
        # Add system message to chat
        from services.elicitation_service import ElicitationService
        ElicitationService.store_chat_message(
            project_id=project_id,
            user_id=current_user.user_id,
            content=f"📋 Table plan saved with {len(tables)} tables.",
            sender="assistant",
            is_question=False,
            message_metadata={"plan_version": plan.version_number, "table_count": len(tables)},
            db=db
        )
        
        return schema_schema.TablePlanResponse(
            plan_id=plan.plan_id,
            project_id=plan.project_id,
            version_number=plan.version_number,
            tables=request.tables,
            created_at=plan.created_at,
            is_active=plan.is_active
        )
        
    except Exception as e:
        print(f"Save table plan error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error saving table plan: {str(e)}"
        )


@router.get("/plan", response_model=schema_schema.TablePlanResponse)
def get_table_plan(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get the current active table plan.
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
    
    plan, tables = SchemaService.get_table_plan(project, db)
    
    table_items = []
    for table in tables:
        table_items.append(schema_schema.TablePlanItem(
            name=table.name,
            description=table.description,
            table_order=table.table_order
        ))
    
    return schema_schema.TablePlanResponse(
        plan_id=plan.plan_id,
        project_id=plan.project_id,
        version_number=plan.version_number,
        tables=table_items,
        created_at=plan.created_at,
        is_active=plan.is_active
    )


@router.post("/plan/tables/add", response_model=schema_schema.TablePlanResponse)
def add_table_to_plan(
    project_id: int,
    request: schema_schema.TableAddRequest,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Add a new table to the current plan.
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
        # Add table
        new_table = SchemaService.add_table_to_plan(project, request, current_user, db)
        
        # Get updated plan
        plan, tables = SchemaService.get_table_plan(project, db)
        
        table_items = []
        for table in tables:
            table_items.append(schema_schema.TablePlanItem(
                name=table.name,
                description=table.description,
                table_order=table.table_order
            ))
        
        # Add system message to chat
        from services.elicitation_service import ElicitationService
        ElicitationService.store_chat_message(
            project_id=project_id,
            user_id=current_user.user_id,
            content=f"➕ Added table: {request.name}",
            sender="assistant",
            is_question=False,
            message_metadata={"action": "add_table", "table_name": request.name},
            db=db
        )
        
        return schema_schema.TablePlanResponse(
            plan_id=plan.plan_id,
            project_id=plan.project_id,
            version_number=plan.version_number,
            tables=table_items,
            created_at=plan.created_at,
            is_active=plan.is_active
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        print(f"Add table error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error adding table: {str(e)}"
        )


@router.delete("/plan/tables/{table_name}", response_model=schema_schema.TablePlanResponse)
def remove_table_from_plan(
    project_id: int,
    table_name: str,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Remove a table from the current plan.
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
        # Remove table
        new_plan = SchemaService.remove_table_from_plan(project, table_name, current_user, db)
        
        # Get updated plan
        plan, tables = SchemaService.get_table_plan(project, db)
        
        table_items = []
        for table in tables:
            table_items.append(schema_schema.TablePlanItem(
                name=table.name,
                description=table.description,
                table_order=table.table_order
            ))
        
        # Add system message to chat
        from services.elicitation_service import ElicitationService
        ElicitationService.store_chat_message(
            project_id=project_id,
            user_id=current_user.user_id,
            content=f"❌ Removed table: {table_name}",
            sender="assistant",
            is_question=False,
            message_metadata={"action": "remove_table", "table_name": table_name},
            db=db
        )
        
        return schema_schema.TablePlanResponse(
            plan_id=plan.plan_id,
            project_id=plan.project_id,
            version_number=plan.version_number,
            tables=table_items,
            created_at=plan.created_at,
            is_active=plan.is_active
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        print(f"Remove table error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error removing table: {str(e)}"
        )


@router.put("/plan/tables/{old_name}/rename/{new_name}", response_model=schema_schema.TablePlanResponse)
def rename_table_in_plan(
    project_id: int,
    old_name: str,
    new_name: str,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Rename a table in the current plan.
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
        # Rename table
        new_plan = SchemaService.rename_table_in_plan(project, old_name, new_name, current_user, db)
        
        # Get updated plan
        plan, tables = SchemaService.get_table_plan(project, db)
        
        table_items = []
        for table in tables:
            table_items.append(schema_schema.TablePlanItem(
                name=table.name,
                description=table.description,
                table_order=table.table_order
            ))
        
        # Add system message to chat
        from services.elicitation_service import ElicitationService
        ElicitationService.store_chat_message(
            project_id=project_id,
            user_id=current_user.user_id,
            content=f"✏️ Renamed table: {old_name} → {new_name}",
            sender="assistant",
            is_question=False,
            message_metadata={"action": "rename_table", "old_name": old_name, "new_name": new_name},
            db=db
        )
        
        return schema_schema.TablePlanResponse(
            plan_id=plan.plan_id,
            project_id=plan.project_id,
            version_number=plan.version_number,
            tables=table_items,
            created_at=plan.created_at,
            is_active=plan.is_active
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        print(f"Rename table error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error renaming table: {str(e)}"
        )


@router.post("/plan/approve", response_model=dict)
def approve_table_plan(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Approve the table plan and move to schema generation phase.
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
    
    # Check if project is in planning phase
    if project.phase != project_schema.ProjectPhase.PHASE_SCHEMA_PLANNING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot approve. Project is in {project.phase} phase."
        )
    
    # Check if there are tables in the plan
    plan, tables = SchemaService.get_table_plan(project, db)
    if not tables:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot approve. No tables in the plan."
        )
    
    # Update project phase
    project.phase = project_schema.ProjectPhase.PHASE_SCHEMA_GENERATION
    project.updated_at = datetime.utcnow()
    db.add(project)
    db.commit()
    
    # Add system message to chat
    from services.elicitation_service import ElicitationService
    ElicitationService.store_chat_message(
        project_id=project_id,
        user_id=current_user.user_id,
        content=f"✅ Table plan approved with {len(tables)} tables. Moving to Schema Generation phase.",
        sender="assistant",
        is_question=False,
        message_metadata={"phase_change": True, "new_phase": project_schema.ProjectPhase.PHASE_SCHEMA_GENERATION},
        db=db
    )
    
    return {
        "message": "Table plan approved successfully",
        "new_phase": project.phase,
        "table_count": len(tables)
    }


# ===== Schema Generation Routes =====

@router.get("/progress", response_model=schema_schema.SchemaProgressResponse)
def get_schema_progress(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get the current progress of schema generation.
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
    
    return SchemaService.get_schema_progress(project, db)


@router.post("/tables/generate-all", response_model=List[schema_schema.TableSchemaResponse])
def generate_all_table_schemas(
    project_id: int,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate schemas for all tables in the plan.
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
    if project.phase not in [project_schema.ProjectPhase.PHASE_SCHEMA_GENERATION,
                              project_schema.ProjectPhase.PHASE_SCHEMA_REVIEW]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot generate schemas. Project is in {project.phase} phase."
        )
    
    # Check quota
    has_quota, remaining = ElicitationService.check_quota(current_user.user_id, db)
    if not has_quota:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Daily quota exceeded. Please try again tomorrow."
        )
    
    try:
        # Generate all schemas
        schemas = SchemaService.generate_all_table_schemas(project, current_user, db)
        
        # Check if all tables are generated and update phase if needed
        progress = SchemaService.get_schema_progress(project, db)
        if progress.is_complete and project.phase == project_schema.ProjectPhase.PHASE_SCHEMA_GENERATION:
            project.phase = project_schema.ProjectPhase.PHASE_SCHEMA_REVIEW
            project.updated_at = datetime.utcnow()
            db.add(project)
            
            # Create schema snapshot - but do it after commit to avoid conflicts
            db.commit()
            
            # Create snapshot in a separate transaction
            SchemaService.create_schema_snapshot(project, "All tables generated", db)
        else:
            db.commit()
        
        # Prepare response
        response = []
        for schema in schemas:
            table = db.query(Table).filter(
                Table.table_id == schema.table_id
            ).first()
            
            response.append(schema_schema.TableSchemaResponse(
                table_id=schema.table_id,
                table_name=table.name,
                table_description=table.description,
                schema=schema_schema.TableSchemaDefinition(
                    table_name=table.name,
                    columns=[schema_schema.ColumnDefinition(**col) for col in schema.columns],
                    primary_key=schema.primary_key,
                    foreign_keys=[schema_schema.ForeignKeyDefinition(**fk) for fk in (schema.foreign_keys or [])],
                    indexes=[schema_schema.IndexDefinition(**idx) for idx in (schema.indexes or [])]
                ),
                version_number=schema.version_number,
                last_updated_at=schema.last_updated_at
            ))
        
        return response
        
    except Exception as e:
        print(f"Schema generation error: {str(e)}")
        import traceback
        traceback.print_exc()
        db.rollback()  # Rollback on error
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating schemas: {str(e)}"
        )


@router.post("/tables/{table_name}/generate", response_model=schema_schema.TableSchemaResponse)
def generate_table_schema(
    project_id: int,
    table_name: str,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate schema for a specific table.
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
    
    # Get the table
    plan, tables = SchemaService.get_table_plan(project, db)
    table = db.query(Table).filter(
        Table.plan_id == plan.plan_id,
        Table.name == table_name
    ).first()
    
    if not table:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Table '{table_name}' not found in the plan"
        )
    
    # Check quota
    has_quota, remaining = ElicitationService.check_quota(current_user.user_id, db)
    if not has_quota:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Daily quota exceeded. Please try again tomorrow."
        )
    
    try:
        # Generate schema
        schema = SchemaService.generate_table_schema(project, table, current_user, db)
        
        return schema_schema.TableSchemaResponse(
            table_id=schema.table_id,
            table_name=table.name,
            table_description=table.description,
            schema=schema_schema.TableSchemaDefinition(
                table_name=table.name,
                columns=[schema_schema.ColumnDefinition(**col) for col in schema.columns],
                primary_key=schema.primary_key,
                foreign_keys=[schema_schema.ForeignKeyDefinition(**fk) for fk in (schema.foreign_keys or [])],
                indexes=[schema_schema.IndexDefinition(**idx) for idx in (schema.indexes or [])]
            ),
            version_number=schema.version_number,
            last_updated_at=schema.last_updated_at
        )
        
    except Exception as e:
        print(f"Table schema generation error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating table schema: {str(e)}"
        )


@router.get("/tables", response_model=List[schema_schema.TableSchemaResponse])
def get_all_table_schemas(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all generated table schemas.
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
    
    schemas = SchemaService.get_all_table_schemas(project, db)
    
    response = []
    for s in schemas:
        response.append(schema_schema.TableSchemaResponse(
            table_id=s["table_id"],
            table_name=s["table_name"],
            table_description=s["table_description"],
            schema=schema_schema.TableSchemaDefinition(
                table_name=s["table_name"],
                columns=[schema_schema.ColumnDefinition(**col) for col in s["schema"].columns],
                primary_key=s["schema"].primary_key,
                foreign_keys=[schema_schema.ForeignKeyDefinition(**fk) for fk in (s["schema"].foreign_keys or [])],
                indexes=[schema_schema.IndexDefinition(**idx) for idx in (s["schema"].indexes or [])]
            ),
            version_number=s["version_number"],
            last_updated_at=s["last_updated_at"]
        ))
    
    return response


@router.get("/tables/{table_name}", response_model=schema_schema.TableSchemaResponse)
def get_table_schema(
    project_id: int,
    table_name: str,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get schema for a specific table.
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
    
    schema = SchemaService.get_table_schema(project, table_name, db)
    if not schema:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Schema for table '{table_name}' not found"
        )
    
    # Get table info
    plan, tables = SchemaService.get_table_plan(project, db)
    table = db.query(Table).filter(
        Table.plan_id == plan.plan_id,
        Table.name == table_name
    ).first()
    
    return schema_schema.TableSchemaResponse(
        table_id=schema.table_id,
        table_name=table_name,
        table_description=table.description,
        schema=schema_schema.TableSchemaDefinition(
            table_name=table_name,
            columns=[schema_schema.ColumnDefinition(**col) for col in schema.columns],
            primary_key=schema.primary_key,
            foreign_keys=[schema_schema.ForeignKeyDefinition(**fk) for fk in (schema.foreign_keys or [])],
            indexes=[schema_schema.IndexDefinition(**idx) for idx in (schema.indexes or [])]
        ),
        version_number=schema.version_number,
        last_updated_at=schema.last_updated_at
    )


@router.put("/tables/{table_name}/revise", response_model=schema_schema.TableSchemaResponse)
def revise_table_schema(
    project_id: int,
    table_name: str,
    request: schema_schema.TableUpdateRequest,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Revise a table schema based on user feedback.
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
    if project.phase != project_schema.ProjectPhase.PHASE_SCHEMA_REVIEW:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot revise. Project is in {project.phase} phase."
        )
    
    # Check quota
    has_quota, remaining = ElicitationService.check_quota(current_user.user_id, db)
    if not has_quota:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Daily quota exceeded. Please try again tomorrow."
        )
    
    try:
        # Revise schema
        updated_schema = SchemaService.revise_table_schema(
            project=project,
            table_name=table_name,
            change_request=request.change_request or "Update schema",
            user=current_user,
            db=db
        )
        
        # Create schema snapshot
        SchemaService.create_schema_snapshot(project, f"Revised table: {table_name}", db)
        
        # Get table info
        plan, tables = SchemaService.get_table_plan(project, db)
        table = db.query(Table).filter(
            Table.plan_id == plan.plan_id,
            Table.name == table_name
        ).first()
        
        return schema_schema.TableSchemaResponse(
            table_id=updated_schema.table_id,
            table_name=table_name,
            table_description=table.description,
            schema=schema_schema.TableSchemaDefinition(
                table_name=table_name,
                columns=[schema_schema.ColumnDefinition(**col) for col in updated_schema.columns],
                primary_key=updated_schema.primary_key,
                foreign_keys=[schema_schema.ForeignKeyDefinition(**fk) for fk in (updated_schema.foreign_keys or [])],
                indexes=[schema_schema.IndexDefinition(**idx) for idx in (updated_schema.indexes or [])]
            ),
            version_number=updated_schema.version_number,
            last_updated_at=updated_schema.last_updated_at
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        print(f"Revision error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error revising schema: {str(e)}"
        )


@router.post("/approve", response_model=dict)
def approve_schema(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Approve the schema and move to finalized phase.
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
    if project.phase != project_schema.ProjectPhase.PHASE_SCHEMA_REVIEW:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot approve. Project is in {project.phase} phase."
        )
    
    # Check if all tables are generated
    progress = SchemaService.get_schema_progress(project, db)
    if not progress.is_complete:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot approve. Pending tables: {', '.join(progress.pending_tables)}"
        )
    
    # Approve schema
    SchemaService.approve_schema(project, db)
    
    # Add system message to chat
    from services.elicitation_service import ElicitationService
    ElicitationService.store_chat_message(
        project_id=project_id,
        user_id=current_user.user_id,
        content=f"✅ Schema approved with {progress.total_tables} tables. Project finalized!",
        sender="assistant",
        is_question=False,
        message_metadata={"phase_change": True, "new_phase": project_schema.ProjectPhase.PHASE_FINALIZED},
        db=db
    )
    
    return {
        "message": "Schema approved successfully",
        "new_phase": project.phase,
        "total_tables": progress.total_tables
    }


@router.get("/assemble", response_model=schema_schema.SchemaAssemblyResponse)
def assemble_schema(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Assemble all table schemas into a complete database schema with SQL.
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
    
    return SchemaService.assemble_schema(project, db)


# ===== Version Control Routes =====

@router.get("/versions", response_model=schema_schema.SchemaVersionListResponse)
def get_version_history(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all schema versions for a project.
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
    
    return SchemaService.get_version_history(project, db)


@router.get("/versions/{version_id}", response_model=schema_schema.SchemaVersionDetailResponse)
def get_version(
    project_id: int,
    version_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get a specific schema version with its snapshot.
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
    
    version = db.query(SchemaVersion).filter(
        SchemaVersion.version_id == version_id,
        SchemaVersion.project_id == project_id
    ).first()
    
    if not version:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Version not found"
        )
    
    table_count = len(version.schema_snapshot.get("tables", [])) if version.schema_snapshot else 0
    
    return schema_schema.SchemaVersionDetailResponse(
        version_id=version.version_id,
        project_id=version.project_id,
        version_number=version.version_number,
        created_at=version.created_at,
        change_summary=version.change_summary,
        llm_provider_used=version.llm_provider_used,
        is_active=version.is_active,
        table_count=table_count,
        schema_snapshot=version.schema_snapshot
    )


@router.post("/versions/rollback/{version_id}", response_model=schema_schema.SchemaVersionResponse)
def rollback_to_version(
    project_id: int,
    version_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Rollback to a previous schema version.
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
        new_version = SchemaService.rollback_to_version(project, version_id, current_user, db)
        
        # Add system message to chat
        from services.elicitation_service import ElicitationService
        ElicitationService.store_chat_message(
            project_id=project_id,
            user_id=current_user.user_id,
            content=f"🔄 Rolled back to schema version {new_version.version_number}",
            sender="assistant",
            is_question=False,
            message_metadata={"rollback": True, "version": new_version.version_number},
            db=db
        )
        
        table_count = len(new_version.schema_snapshot.get("tables", [])) if new_version.schema_snapshot else 0
        
        return schema_schema.SchemaVersionResponse(
            version_id=new_version.version_id,
            project_id=new_version.project_id,
            version_number=new_version.version_number,
            created_at=new_version.created_at,
            change_summary=new_version.change_summary,
            llm_provider_used=new_version.llm_provider_used,
            is_active=new_version.is_active,
            table_count=table_count
        )
        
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