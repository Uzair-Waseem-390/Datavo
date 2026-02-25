from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Dict, Any, Optional, Tuple
import json

from models.user import User
from models.project import Project
from models.schema import SchemaPlan, Table, TableSchema, SchemaVersion
from schemas import schema_schema, project_schema
from ai_agent.ai_main import ai_services
from services.elicitation_service import ElicitationService


class SchemaService:
    """Service for handling table planning and schema generation"""
    
    @staticmethod
    def get_or_create_active_plan(project: Project, db: Session) -> SchemaPlan:
        """
        Get the active schema plan for a project, or create a new one if none exists.
        """
        active_plan = db.query(SchemaPlan).filter(
            SchemaPlan.project_id == project.project_id,
            SchemaPlan.is_active == True
        ).first()
        
        if not active_plan:
            # Create new plan
            active_plan = SchemaPlan(
                project_id=project.project_id,
                version_number=1,
                created_by=project.user_id,
                change_summary="Initial table plan",
                llm_provider_used="gemini",
                is_active=True
            )
            db.add(active_plan)
            db.commit()
            db.refresh(active_plan)
        
        return active_plan
    
    @staticmethod
    def generate_table_list(
        project: Project,
        user: User,
        db: Session
    ) -> List[schema_schema.TablePlanItem]:
        """
        Generate list of tables using AI based on structured state and SRS.
        """
        # Get structured state
        structured_state = project.structured_state
        
        # Get SRS summary for context (if available)
        srs_summary = ""
        from models.srs import SRSVersion, SRSSection
        active_srs = db.query(SRSVersion).filter(
            SRSVersion.project_id == project.project_id,
            SRSVersion.is_active == True
        ).first()
        
        if active_srs:
            sections = db.query(SRSSection).filter(
                SRSSection.version_id == active_srs.version_id
            ).all()
            srs_summary = "\n".join([f"{s.section_name}: {s.content[:200]}..." for s in sections])
        
        # Prepare user message for AI
        user_message = f"""
Generate a list of database tables needed for this project.

Structured Requirements:
{json.dumps(structured_state, indent=2)}

SRS Summary:
{srs_summary}

Generate a comprehensive list of tables. Each table should have:
- name: A clear, concise table name (snake_case)
- description: Brief description of what this table stores

Focus on the core entities and relationships needed for the system.
"""
        
        # Call AI service
        ai_result = ai_services(
            user_id=user.user_id,
            project_phase="table_list",
            user_message=user_message,
            current_structure_state=structured_state,
            db=db
        )
        
        # Check for AI error
        if isinstance(ai_result, dict) and "error" in ai_result:
            raise Exception(ai_result["error"])
        
        # Convert to TablePlanItem list
        tables = []
        for idx, table in enumerate(ai_result.tables):
            tables.append(schema_schema.TablePlanItem(
                name=table.name,
                description=table.description,
                table_order=idx + 1
            ))
        
        return tables
    
    @staticmethod
    def save_table_plan(
        project: Project,
        tables: List[schema_schema.TablePlanItem],
        user: User,
        change_summary: str,
        db: Session
    ) -> SchemaPlan:
        """
        Save or update table plan (creates new version).
        """
        # Deactivate current active plan
        current_active = db.query(SchemaPlan).filter(
            SchemaPlan.project_id == project.project_id,
            SchemaPlan.is_active == True
        ).first()
        
        if current_active:
            current_active.is_active = False
            db.add(current_active)
        
        # Get next version number
        max_version = db.query(SchemaPlan).filter(
            SchemaPlan.project_id == project.project_id
        ).count()
        new_version = max_version + 1
        
        # Create new plan
        plan = SchemaPlan(
            project_id=project.project_id,
            version_number=new_version,
            created_by=user.user_id,
            change_summary=change_summary,
            llm_provider_used="gemini",
            is_active=True
        )
        db.add(plan)
        db.flush()  # Get plan_id
        
        # Add tables
        for table in tables:
            db_table = Table(
                plan_id=plan.plan_id,
                name=table.name,
                description=table.description,
                table_order=table.table_order,
                is_generated=False
            )
            db.add(db_table)
        
        db.commit()
        db.refresh(plan)
        
        return plan
    
    @staticmethod
    def get_table_plan(project: Project, db: Session) -> Tuple[SchemaPlan, List[Table]]:
        """
        Get the active table plan with its tables.
        """
        plan = SchemaService.get_or_create_active_plan(project, db)
        tables = db.query(Table).filter(
            Table.plan_id == plan.plan_id
        ).order_by(Table.table_order).all()
        
        return plan, tables
    
    @staticmethod
    def add_table_to_plan(
        project: Project,
        table_data: schema_schema.TableAddRequest,
        user: User,
        db: Session
    ) -> Table:
        """
        Add a new table to the current plan (creates new plan version).
        """
        # Get current plan and tables
        current_plan, current_tables = SchemaService.get_table_plan(project, db)
        
        # Check if table name already exists
        if any(t.name.lower() == table_data.name.lower() for t in current_tables):
            raise ValueError(f"Table '{table_data.name}' already exists in the plan")
        
        # Create new table list with added table
        tables = []
        for t in current_tables:
            tables.append(schema_schema.TablePlanItem(
                name=t.name,
                description=t.description,
                table_order=t.table_order
            ))
        
        # Add new table at the end
        new_table = schema_schema.TablePlanItem(
            name=table_data.name,
            description=table_data.description,
            table_order=len(tables) + 1
        )
        tables.append(new_table)
        
        # Save new plan version
        new_plan = SchemaService.save_table_plan(
            project=project,
            tables=tables,
            user=user,
            change_summary=f"Added table: {table_data.name}",
            db=db
        )
        
        # Return the newly created table
        new_table_record = db.query(Table).filter(
            Table.plan_id == new_plan.plan_id,
            Table.name == table_data.name
        ).first()
        
        return new_table_record
    
    @staticmethod
    def remove_table_from_plan(
        project: Project,
        table_name: str,
        user: User,
        db: Session
    ) -> SchemaPlan:
        """
        Remove a table from the current plan (creates new plan version).
        """
        # Get current plan and tables
        current_plan, current_tables = SchemaService.get_table_plan(project, db)
        
        # Filter out the table to remove
        tables = []
        for idx, t in enumerate(current_tables):
            if t.name.lower() != table_name.lower():
                tables.append(schema_schema.TablePlanItem(
                    name=t.name,
                    description=t.description,
                    table_order=len(tables) + 1  # Reorder
                ))
        
        if len(tables) == len(current_tables):
            raise ValueError(f"Table '{table_name}' not found in the plan")
        
        # Save new plan version
        new_plan = SchemaService.save_table_plan(
            project=project,
            tables=tables,
            user=user,
            change_summary=f"Removed table: {table_name}",
            db=db
        )
        
        return new_plan
    
    @staticmethod
    def rename_table_in_plan(
        project: Project,
        old_name: str,
        new_name: str,
        user: User,
        db: Session
    ) -> SchemaPlan:
        """
        Rename a table in the current plan (creates new plan version).
        """
        # Get current plan and tables
        current_plan, current_tables = SchemaService.get_table_plan(project, db)
        
        # Check if new name already exists
        if any(t.name.lower() == new_name.lower() for t in current_tables):
            raise ValueError(f"Table '{new_name}' already exists in the plan")
        
        # Update the table name
        tables = []
        table_found = False
        for t in current_tables:
            if t.name.lower() == old_name.lower():
                tables.append(schema_schema.TablePlanItem(
                    name=new_name,
                    description=t.description,
                    table_order=t.table_order
                ))
                table_found = True
            else:
                tables.append(schema_schema.TablePlanItem(
                    name=t.name,
                    description=t.description,
                    table_order=t.table_order
                ))
        
        if not table_found:
            raise ValueError(f"Table '{old_name}' not found in the plan")
        
        # Save new plan version
        new_plan = SchemaService.save_table_plan(
            project=project,
            tables=tables,
            user=user,
            change_summary=f"Renamed table: {old_name} → {new_name}",
            db=db
        )
        
        return new_plan
    
    @staticmethod
    def generate_table_schema(
        project: Project,
        table: Table,
        user: User,
        db: Session
    ) -> TableSchema:
        """
        Generate schema for a single table using AI.
        """
        # Get structured state
        structured_state = project.structured_state
        
        # Get other tables for context (to handle relationships)
        plan, all_tables = SchemaService.get_table_plan(project, db)
        other_tables = [t for t in all_tables if t.table_id != table.table_id]
        
        other_tables_context = ""
        if other_tables:
            other_tables_context = "Other tables in the schema:\n"
            for t in other_tables:
                existing_schema = db.query(TableSchema).filter(
                    TableSchema.table_id == t.table_id
                ).first()
                if existing_schema:
                    other_tables_context += f"- {t.name}: {t.description} (already generated)\n"
                else:
                    other_tables_context += f"- {t.name}: {t.description} (pending)\n"
        
        # Prepare user message for AI
        user_message = f"""
    Generate the database schema for the '{table.name}' table.

    Table Description: {table.description or 'No description provided'}

    {other_tables_context}

    Structured Requirements:
    {json.dumps(structured_state, indent=2)}

    Generate a comprehensive schema including:
    - columns: name, type, nullable, default, etc.
    - primary_key: which columns form the primary key
    - foreign_keys: references to other tables
    - indexes: for performance optimization

    Follow these rules:
    1. Use appropriate SQL data types
    2. Include foreign keys to maintain relationships with other tables
    3. Add indexes on foreign keys and frequently queried columns
    4. Follow naming conventions (snake_case)
    5. Be consistent with existing tables
    """
        
        # Call AI service
        ai_result = ai_services(
            user_id=user.user_id,
            project_phase="table_schema",
            user_message=user_message,
            current_structure_state=structured_state,
            db=db
        )
        
        # Check for AI error
        if isinstance(ai_result, dict) and "error" in ai_result:
            raise Exception(ai_result["error"])
        
        # Convert AI response to our schema format
        columns = []
        for col in ai_result.columns:
            columns.append({
                "name": col.name,
                "type": col.type,
                "nullable": col.nullable,
                "primary_key": col.primary_key,
                "foreign_key": col.foreign_key
            })
        
        # Handle primary_key (could be None, a list, or a string)
        primary_key = None
        if hasattr(ai_result, 'primary_key') and ai_result.primary_key:
            if isinstance(ai_result.primary_key, list):
                primary_key = ai_result.primary_key
            elif isinstance(ai_result.primary_key, str):
                primary_key = [ai_result.primary_key]
        
        # Prepare foreign keys list
        foreign_keys = []
        if hasattr(ai_result, 'foreign_keys') and ai_result.foreign_keys:
            for fk in ai_result.foreign_keys:
                foreign_keys.append({
                    "column": fk.column,
                    "references_table": fk.references_table,
                    "references_column": fk.references_column,
                    "on_delete": getattr(fk, 'on_delete', 'SET NULL'),
                    "on_update": getattr(fk, 'on_update', 'CASCADE')
                })
        
        # Prepare indexes list
        indexes = []
        if hasattr(ai_result, 'indexes') and ai_result.indexes:
            for idx in ai_result.indexes:
                indexes.append({
                    "name": idx.name,
                    "columns": idx.columns,
                    "unique": getattr(idx, 'unique', False)
                })
        
        # Check if schema already exists
        existing_schema = db.query(TableSchema).filter(
            TableSchema.table_id == table.table_id
        ).first()
        
        if existing_schema:
            # Update existing schema
            existing_schema.columns = columns
            existing_schema.primary_key = primary_key
            existing_schema.foreign_keys = foreign_keys if foreign_keys else None
            existing_schema.indexes = indexes if indexes else None
            existing_schema.version_number += 1
            existing_schema.last_updated_at = datetime.utcnow()
            db.add(existing_schema)
            db.commit()
            db.refresh(existing_schema)
            
            # Mark table as generated
            table.is_generated = True
            table.updated_at = datetime.utcnow()
            db.add(table)
            db.commit()
            
            return existing_schema
        else:
            # Create new schema
            table_schema = TableSchema(
                table_id=table.table_id,
                columns=columns,
                primary_key=primary_key,
                foreign_keys=foreign_keys if foreign_keys else None,
                indexes=indexes if indexes else None,
                version_number=1
            )
            db.add(table_schema)
            
            # Mark table as generated
            table.is_generated = True
            table.updated_at = datetime.utcnow()
            db.add(table)
            
            db.commit()
            db.refresh(table_schema)
            
            return table_schema
    
    @staticmethod
    def generate_all_table_schemas(
        project: Project,
        user: User,
        db: Session
    ) -> List[TableSchema]:
        """
        Generate schemas for all tables in the plan.
        """
        plan, tables = SchemaService.get_table_plan(project, db)
        generated_schemas = []
        
        for table in tables:
            if not table.is_generated:
                schema = SchemaService.generate_table_schema(project, table, user, db)
                generated_schemas.append(schema)
        
        return generated_schemas
    
    @staticmethod
    def get_table_schema(
        project: Project,
        table_name: str,
        db: Session
    ) -> Optional[TableSchema]:
        """
        Get schema for a specific table.
        """
        plan, tables = SchemaService.get_table_plan(project, db)
        
        table = db.query(Table).filter(
            Table.plan_id == plan.plan_id,
            Table.name == table_name
        ).first()
        
        if not table:
            return None
        
        return db.query(TableSchema).filter(
            TableSchema.table_id == table.table_id
        ).first()
    
    @staticmethod
    def get_all_table_schemas(
        project: Project,
        db: Session
    ) -> List[Dict[str, Any]]:
        """
        Get all table schemas for the active plan.
        """
        plan, tables = SchemaService.get_table_plan(project, db)
        result = []
        
        for table in tables:
            schema = db.query(TableSchema).filter(
                TableSchema.table_id == table.table_id
            ).first()
            
            if schema:
                result.append({
                    "table_id": table.table_id,
                    "table_name": table.name,
                    "table_description": table.description,
                    "schema": schema,  # This is still the SQLAlchemy object
                    "version_number": schema.version_number,
                    "last_updated_at": schema.last_updated_at
                })
        
        return result
    
    @staticmethod
    def revise_table_schema(
        project: Project,
        table_name: str,
        change_request: str,
        user: User,
        db: Session
    ) -> TableSchema:
        """
        Revise a table schema based on user feedback.
        """
        # Get the table
        plan, tables = SchemaService.get_table_plan(project, db)
        table = db.query(Table).filter(
            Table.plan_id == plan.plan_id,
            Table.name == table_name
        ).first()
        
        if not table:
            raise ValueError(f"Table '{table_name}' not found")
        
        # Get existing schema
        existing_schema = db.query(TableSchema).filter(
            TableSchema.table_id == table.table_id
        ).first()
        
        if not existing_schema:
            raise ValueError(f"Schema for table '{table_name}' not found")
        
        # Get other tables for context
        all_tables = db.query(Table).filter(
            Table.plan_id == plan.plan_id
        ).all()
        
        other_tables_context = ""
        for t in all_tables:
            if t.table_id != table.table_id:
                t_schema = db.query(TableSchema).filter(
                    TableSchema.table_id == t.table_id
                ).first()
                if t_schema:
                    other_tables_context += f"- {t.name}: has schema\n"
        
        # Prepare user message for AI
        user_message = f"""
    Revise the schema for table '{table.name}'.

    Current Schema:
    {json.dumps({
        'columns': existing_schema.columns,
        'primary_key': existing_schema.primary_key,
        'foreign_keys': existing_schema.foreign_keys,
        'indexes': existing_schema.indexes
    }, indent=2)}

    Change requested by user:
    {change_request}

    {other_tables_context}

    Structured Requirements:
    {json.dumps(project.structured_state, indent=2)}

    Generate the updated schema for ONLY this table. Maintain consistency with other tables.
    """
        
        # Call AI service
        ai_result = ai_services(
            user_id=user.user_id,
            project_phase="table_revision",
            user_message=user_message,
            current_structure_state=project.structured_state,
            db=db
        )
        
        # Check for AI error
        if isinstance(ai_result, dict) and "error" in ai_result:
            raise Exception(ai_result["error"])
        
        # Update columns
        new_columns = []
        for col in ai_result.columns:
            new_columns.append({
                "name": col.name,
                "type": col.type,
                "nullable": col.nullable,
                "primary_key": col.primary_key,
                "foreign_key": col.foreign_key
            })
        
        # Handle primary_key
        primary_key = None
        if hasattr(ai_result, 'primary_key') and ai_result.primary_key:
            if isinstance(ai_result.primary_key, list):
                primary_key = ai_result.primary_key
            elif isinstance(ai_result.primary_key, str):
                primary_key = [ai_result.primary_key]
        
        # Update foreign_keys
        foreign_keys = []
        if hasattr(ai_result, 'foreign_keys') and ai_result.foreign_keys:
            for fk in ai_result.foreign_keys:
                foreign_keys.append({
                    "column": fk.column,
                    "references_table": fk.references_table,
                    "references_column": fk.references_column,
                    "on_delete": getattr(fk, 'on_delete', 'SET NULL'),
                    "on_update": getattr(fk, 'on_update', 'CASCADE')
                })
        
        # Update indexes
        indexes = []
        if hasattr(ai_result, 'indexes') and ai_result.indexes:
            for idx in ai_result.indexes:
                indexes.append({
                    "name": idx.name,
                    "columns": idx.columns,
                    "unique": getattr(idx, 'unique', False)
                })
        
        # Update schema
        existing_schema.columns = new_columns
        existing_schema.primary_key = primary_key
        existing_schema.foreign_keys = foreign_keys if foreign_keys else None
        existing_schema.indexes = indexes if indexes else None
        existing_schema.version_number += 1
        existing_schema.last_updated_at = datetime.utcnow()
        
        db.add(existing_schema)
        db.commit()
        db.refresh(existing_schema)
        
        return existing_schema
    
    @staticmethod
    def approve_schema(project: Project, db: Session) -> Project:
        """
        Approve the schema and move to finalized phase.
        """
        # Create a schema version snapshot
        SchemaService.create_schema_snapshot(project, "Schema approved", db)
        
        # Update project phase
        project.phase = project_schema.ProjectPhase.PHASE_FINALIZED
        project.updated_at = datetime.utcnow()
        db.add(project)
        db.commit()
        db.refresh(project)
        
        return project
    
    @staticmethod
    def create_schema_snapshot(
        project: Project,
        change_summary: str,
        db: Session
    ) -> SchemaVersion:
        """
        Create a snapshot of the current schema state.
        """
        # Get all table schemas
        schemas = SchemaService.get_all_table_schemas(project, db)
        
        # Convert to JSON-serializable format
        tables_data = []
        for schema_data in schemas:
            # Get the table schema object
            table_schema = schema_data["schema"]
            
            # Convert to dictionary
            tables_data.append({
                "table_id": schema_data["table_id"],
                "table_name": schema_data["table_name"],
                "table_description": schema_data["table_description"],
                "schema": {
                    "columns": table_schema.columns,
                    "primary_key": table_schema.primary_key,
                    "foreign_keys": table_schema.foreign_keys,
                    "indexes": table_schema.indexes,
                    "version_number": table_schema.version_number
                },
                "version_number": schema_data["version_number"],
                "last_updated_at": schema_data["last_updated_at"].isoformat() if schema_data["last_updated_at"] else None
            })
        
        # Create snapshot
        snapshot = {
            "tables": tables_data,
            "created_at": datetime.utcnow().isoformat()
        }
        
        # Get next version number
        max_version = db.query(SchemaVersion).filter(
            SchemaVersion.project_id == project.project_id
        ).count()
        new_version = max_version + 1
        
        # Deactivate current active version
        current_active = db.query(SchemaVersion).filter(
            SchemaVersion.project_id == project.project_id,
            SchemaVersion.is_active == True
        ).first()
        
        if current_active:
            current_active.is_active = False
            db.add(current_active)
        
        # Create new version
        schema_version = SchemaVersion(
            project_id=project.project_id,
            version_number=new_version,
            created_by=project.user_id,
            schema_snapshot=snapshot,
            change_summary=change_summary,
            llm_provider_used="gemini",
            is_active=True
        )
        
        db.add(schema_version)
        db.commit()
        db.refresh(schema_version)
        
        return schema_version
    
    @staticmethod
    def get_schema_progress(project: Project, db: Session) -> schema_schema.SchemaProgressResponse:
        """
        Get the current progress of schema generation.
        """
        plan, tables = SchemaService.get_table_plan(project, db)
        
        generated = []
        pending = []
        
        for table in tables:
            schema = db.query(TableSchema).filter(
                TableSchema.table_id == table.table_id
            ).first()
            
            if schema:
                generated.append(table.name)
            else:
                pending.append(table.name)
        
        return schema_schema.SchemaProgressResponse(
            project_id=project.project_id,
            project_phase=project.phase,
            plan_version=plan.version_number,
            total_tables=len(tables),
            generated_tables=generated,
            pending_tables=pending,
            is_complete=len(pending) == 0,
            current_plan_id=plan.plan_id
        )
    
    @staticmethod
    def assemble_schema(project: Project, db: Session) -> schema_schema.SchemaAssemblyResponse:
        """
        Assemble all table schemas into a complete database schema.
        """
        schemas = SchemaService.get_all_table_schemas(project, db)
        plan, tables = SchemaService.get_table_plan(project, db)
        
        # Generate SQL representation
        sql_lines = ["-- Database Schema Generated by Datavo", f"-- Project: {project.name}", f"-- Generated: {datetime.utcnow().isoformat()}", ""]
        
        for schema_data in schemas:
            table = next((t for t in tables if t.table_id == schema_data["table_id"]), None)
            if table and schema_data["schema"]:
                sql_lines.append(f"-- Table: {table.name}")
                sql_lines.append(f"-- Description: {table.description}")
                sql_lines.append("")
                
                # Generate CREATE TABLE statement
                create_stmt = SchemaService.generate_create_table_sql(
                    table.name, 
                    schema_data["schema"]
                )
                sql_lines.append(create_stmt)
                sql_lines.append("")
        
        # Convert schemas to response format
        table_responses = []
        for s in schemas:
            schema_obj = s["schema"]
            table_responses.append(schema_schema.TableSchemaResponse(
                table_id=s["table_id"],
                table_name=s["table_name"],
                table_description=s["table_description"],
                schema=schema_schema.TableSchemaDefinition(
                    table_name=s["table_name"],
                    columns=[schema_schema.ColumnDefinition(**col) for col in schema_obj.columns],
                    primary_key=schema_obj.primary_key,
                    foreign_keys=[schema_schema.ForeignKeyDefinition(**fk) for fk in (schema_obj.foreign_keys or [])],
                    indexes=[schema_schema.IndexDefinition(**idx) for idx in (schema_obj.indexes or [])]
                ),
                version_number=s["version_number"],
                last_updated_at=s["last_updated_at"]
            ))
        
        return schema_schema.SchemaAssemblyResponse(
            project_id=project.project_id,
            project_name=project.name,
            plan_version=plan.version_number,
            tables=table_responses,
            generated_at=datetime.utcnow(),
            sql_representation="\n".join(sql_lines)
        )
    
    @staticmethod
    def generate_create_table_sql(table_name: str, schema: TableSchema) -> str:
        """Generate CREATE TABLE SQL statement from schema"""
        lines = [f"CREATE TABLE {table_name} ("]
        
        # Add columns
        column_lines = []
        for col in schema.columns:
            col_def = f"    {col['name']} {col['type']}"
            if not col.get('nullable', True):
                col_def += " NOT NULL"
            if col.get('unique'):
                col_def += " UNIQUE"
            if col.get('default') is not None:
                col_def += f" DEFAULT {col['default']}"
            column_lines.append(col_def)
        
        # Add primary key
        if schema.primary_key:
            if isinstance(schema.primary_key, list):
                pk = ", ".join(schema.primary_key)
            else:
                pk = schema.primary_key
            column_lines.append(f"    PRIMARY KEY ({pk})")
        
        # Add foreign keys
        if schema.foreign_keys:
            for fk in schema.foreign_keys:
                fk_def = f"    FOREIGN KEY ({fk['column']}) REFERENCES {fk['references_table']}({fk['references_column']})"
                if fk.get('on_delete'):
                    fk_def += f" ON DELETE {fk['on_delete']}"
                if fk.get('on_update'):
                    fk_def += f" ON UPDATE {fk['on_update']}"
                column_lines.append(fk_def)
        
        lines.append(",\n".join(column_lines))
        lines.append(");")
        
        # Add indexes
        if schema.indexes:
            lines.append("")
            for idx in schema.indexes:
                idx_name = idx.get('name', f"idx_{table_name}_{'_'.join(idx['columns'])}")
                unique = "UNIQUE " if idx.get('unique') else ""
                columns = ", ".join(idx['columns'])
                lines.append(f"CREATE {unique}INDEX {idx_name} ON {table_name} ({columns});")
        
        return "\n".join(lines)
    
    @staticmethod
    def get_version_history(project: Project, db: Session) -> schema_schema.SchemaVersionListResponse:
        """
        Get all schema versions for a project.
        """
        versions = db.query(SchemaVersion).filter(
            SchemaVersion.project_id == project.project_id
        ).order_by(SchemaVersion.version_number.desc()).all()
        
        version_responses = []
        for v in versions:
            table_count = len(v.schema_snapshot.get("tables", [])) if v.schema_snapshot else 0
            version_responses.append(schema_schema.SchemaVersionResponse(
                version_id=v.version_id,
                project_id=v.project_id,
                version_number=v.version_number,
                created_at=v.created_at,
                change_summary=v.change_summary,
                llm_provider_used=v.llm_provider_used,
                is_active=v.is_active,
                table_count=table_count
            ))
        
        return schema_schema.SchemaVersionListResponse(
            project_id=project.project_id,
            versions=version_responses,
            total=len(version_responses)
        )
    
    @staticmethod
    def rollback_to_version(
        project: Project,
        version_id: int,
        user: User,
        db: Session
    ) -> SchemaVersion:
        """
        Rollback to a previous schema version.
        """
        # Get the version to rollback to
        target_version = db.query(SchemaVersion).filter(
            SchemaVersion.version_id == version_id,
            SchemaVersion.project_id == project.project_id
        ).first()
        
        if not target_version:
            raise ValueError(f"Version {version_id} not found")
        
        # Create new version from snapshot
        new_version = SchemaVersion(
            project_id=project.project_id,
            version_number=target_version.version_number + 1,
            created_by=user.user_id,
            schema_snapshot=target_version.schema_snapshot,
            change_summary=f"Rollback to version {target_version.version_number}",
            llm_provider_used="gemini",
            is_active=True
        )
        
        db.add(new_version)
        
        # Deactivate current active
        current_active = db.query(SchemaVersion).filter(
            SchemaVersion.project_id == project.project_id,
            SchemaVersion.is_active == True
        ).first()
        
        if current_active:
            current_active.is_active = False
            db.add(current_active)
        
        db.commit()
        db.refresh(new_version)
        
        return new_version