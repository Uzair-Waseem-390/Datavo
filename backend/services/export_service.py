from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Dict, Any, Optional
import os
import hashlib
from pathlib import Path

from models.project import Project
from models.schema import SchemaPlan, Table, TableSchema, SchemaVersion
from schemas import export_schema
from services.sql_generator import SQLGenerator


class ExportService:
    """Service for handling exports"""
    
    # Export directory
    EXPORT_DIR = Path(__file__).parent.parent / "exports"
    
    @classmethod
    def ensure_export_dir(cls):
        """Ensure export directory exists"""
        cls.EXPORT_DIR.mkdir(exist_ok=True)
    
    @classmethod
    def get_table_schemas(cls, project: Project, db: Session) -> List[Dict[str, Any]]:
        """Get all table schemas in a format suitable for export"""
        # Get active plan
        plan = db.query(SchemaPlan).filter(
            SchemaPlan.project_id == project.project_id,
            SchemaPlan.is_active == True
        ).first()
        
        if not plan:
            return []
        
        # Get all tables
        tables = db.query(Table).filter(
            Table.plan_id == plan.plan_id
        ).order_by(Table.table_order).all()
        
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
                    "schema": {
                        "columns": schema.columns,
                        "primary_key": schema.primary_key,
                        "foreign_keys": schema.foreign_keys,
                        "indexes": schema.indexes,
                        "version_number": schema.version_number
                    }
                })
        
        return result
    
    @classmethod
    def export_sql(
        cls,
        project: Project,
        dialect: str,
        db: Session,
        include_drop: bool = False,
        include_create: bool = True,
        include_indexes: bool = True,
        include_foreign_keys: bool = True
    ) -> str:
        """Export schema as SQL"""
        # Get table schemas
        tables = cls.get_table_schemas(project, db)
        
        if not tables:
            return "-- No tables found in the schema"
        
        # Generate SQL
        sql = SQLGenerator.generate(
            dialect=dialect,
            tables=tables,
            include_drop=include_drop,
            include_create=include_create,
            include_indexes=include_indexes,
            include_foreign_keys=include_foreign_keys
        )
        
        return sql
    
    @classmethod
    def save_export_to_file(
        cls,
        project: Project,
        dialect: str,
        sql: str,
        user_id: int
    ) -> str:
        """Save SQL to file and return file path"""
        cls.ensure_export_dir()
        
        # Create filename
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        safe_project_name = "".join(c for c in project.name if c.isalnum() or c in (' ', '-', '_')).replace(' ', '_')
        filename = f"{safe_project_name}_{dialect}_{timestamp}.sql"
        filepath = cls.EXPORT_DIR / filename
        
        # Write to file
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(sql)
        
        return str(filepath)
    
    @classmethod
    def get_available_formats(cls) -> List[export_schema.ExportFormat]:
        """Get list of available export formats"""
        return [
            export_schema.ExportFormat(
                name="PostgreSQL",
                dialect="postgresql",
                description="SQL for PostgreSQL databases",
                file_extension=".sql"
            ),
            export_schema.ExportFormat(
                name="MySQL",
                dialect="mysql",
                description="SQL for MySQL databases",
                file_extension=".sql"
            ),
            export_schema.ExportFormat(
                name="SQLite",
                dialect="sqlite",
                description="SQL for SQLite databases",
                file_extension=".sql"
            )
        ]
    
    @classmethod
    def get_export_history(cls, project: Project, db: Session) -> List[export_schema.ExportHistoryItem]:
        """Get export history (from filesystem)"""
        cls.ensure_export_dir()
        
        exports = []
        safe_project_name = "".join(c for c in project.name if c.isalnum() or c in (' ', '-', '_')).replace(' ', '_')
        
        for filepath in cls.EXPORT_DIR.glob(f"{safe_project_name}_*.sql"):
            try:
                # Parse filename: project_dialect_timestamp.sql
                filename = filepath.name
                parts = filename.replace('.sql', '').split('_')
                
                if len(parts) >= 3:
                    dialect = parts[-2]
                    timestamp_str = parts[-1]
                    
                    # Parse timestamp
                    try:
                        timestamp = datetime.strptime(timestamp_str, "%Y%m%d_%H%M%S")
                    except:
                        timestamp = datetime.fromtimestamp(filepath.stat().st_mtime)
                    
                    # Get file size
                    file_size = filepath.stat().st_size
                    
                    exports.append(export_schema.ExportHistoryItem(
                        export_id=hashlib.md5(filename.encode()).hexdigest()[:8],
                        project_id=project.project_id,
                        dialect=dialect,
                        exported_at=timestamp,
                        table_count=0,  # Could parse from file if needed
                        file_size=file_size,
                        download_url=f"/exports/{filename}"
                    ))
            except Exception as e:
                print(f"Error parsing export file {filepath}: {e}")
        
        # Sort by date, newest first
        exports.sort(key=lambda x: x.exported_at, reverse=True)
        
        return exports