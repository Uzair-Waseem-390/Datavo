from fastapi import APIRouter, HTTPException, Depends, status, Query, Response
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import os
from pathlib import Path

from core.database import get_db
from core import security
from models.user import User
from models.project import Project
from schemas import export_schema, project_schema
from services.export_service import ExportService
from services.elicitation_service import ElicitationService


router = APIRouter(prefix="/projects/{project_id}/export", tags=["Export"])


@router.get("/formats", response_model=List[export_schema.ExportFormat])
def get_export_formats(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get available export formats.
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
    
    return ExportService.get_available_formats()


@router.post("/sql", response_model=export_schema.ExportResponse)
def export_sql(
    project_id: int,
    request: export_schema.ExportRequest,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Export schema as SQL for the specified database dialect.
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
    
    # Check if project is in finalized phase
    if project.phase != project_schema.ProjectPhase.PHASE_FINALIZED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot export. Project is in {project.phase} phase. Please approve the schema first."
        )
    
    try:
        # Generate SQL
        sql = ExportService.export_sql(
            project=project,
            dialect=request.dialect,
            db=db,
            include_drop=request.include_drop_statements,
            include_create=request.include_create_statements,
            include_indexes=request.include_indexes,
            include_foreign_keys=request.include_foreign_keys
        )
        
        # Save to file
        filepath = ExportService.save_export_to_file(
            project=project,
            dialect=request.dialect,
            sql=sql,
            user_id=current_user.user_id
        )
        
        # Get table count
        tables = ExportService.get_table_schemas(project, db)
        table_count = len(tables)
        
        # Add system message to chat
        from services.elicitation_service import ElicitationService
        ElicitationService.store_chat_message(
            project_id=project_id,
            user_id=current_user.user_id,
            content=f"📤 Exported schema as {request.dialect} SQL with {table_count} tables.",
            sender="assistant",
            is_question=False,
            message_metadata={
                "export": True,
                "dialect": request.dialect,
                "table_count": table_count,
                "file": os.path.basename(filepath)
            },
            db=db
        )
        
        return export_schema.ExportResponse(
            project_id=project.project_id,
            project_name=project.name,
            dialect=request.dialect,
            sql=sql,
            table_count=table_count,
            generated_at=datetime.utcnow(),
            download_url=f"/projects/{project_id}/export/download/{os.path.basename(filepath)}"
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        print(f"Export error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error exporting schema: {str(e)}"
        )


@router.get("/sql", response_model=export_schema.ExportResponse)
def preview_sql(
    project_id: int,
    dialect: str = Query("postgresql", regex="^(postgresql|mysql|sqlite)$"),
    include_drop: bool = Query(False),
    include_create: bool = Query(True),
    include_indexes: bool = Query(True),
    include_foreign_keys: bool = Query(True),
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Preview SQL without saving to file.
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
        # Generate SQL
        sql = ExportService.export_sql(
            project=project,
            dialect=dialect,
            db=db,
            include_drop=include_drop,
            include_create=include_create,
            include_indexes=include_indexes,
            include_foreign_keys=include_foreign_keys
        )
        
        # Get table count
        tables = ExportService.get_table_schemas(project, db)
        table_count = len(tables)
        
        return export_schema.ExportResponse(
            project_id=project.project_id,
            project_name=project.name,
            dialect=dialect,
            sql=sql,
            table_count=table_count,
            generated_at=datetime.utcnow(),
            download_url=None
        )
        
    except Exception as e:
        print(f"Preview error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating preview: {str(e)}"
        )


@router.get("/download/{filename}")
def download_export(
    project_id: int,
    filename: str,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Download an exported SQL file.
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
    
    # Security: Ensure filename matches project name pattern
    safe_project_name = "".join(c for c in project.name if c.isalnum() or c in (' ', '-', '_')).replace(' ', '_')
    if not filename.startswith(safe_project_name):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    # Construct file path
    filepath = ExportService.EXPORT_DIR / filename
    
    if not filepath.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Export file not found"
        )
    
    return FileResponse(
        path=filepath,
        filename=filename,
        media_type="application/sql",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


@router.get("/history", response_model=List[export_schema.ExportHistoryItem])
def get_export_history(
    project_id: int,
    limit: int = Query(10, ge=1, le=50),
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get export history for a project.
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
    
    history = ExportService.get_export_history(project, db)
    
    # Apply limit
    return history[:limit]


@router.delete("/history/{export_id}")
def delete_export(
    project_id: int,
    export_id: str,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete an export file.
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
    
    # Find the file
    safe_project_name = "".join(c for c in project.name if c.isalnum() or c in (' ', '-', '_')).replace(' ', '_')
    found_file = None
    
    for filepath in ExportService.EXPORT_DIR.glob(f"{safe_project_name}_*.sql"):
        if hashlib.md5(filepath.name.encode()).hexdigest()[:8] == export_id:
            found_file = filepath
            break
    
    if not found_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Export not found"
        )
    
    # Delete the file
    try:
        os.remove(found_file)
        return {"message": "Export deleted successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error deleting export: {str(e)}"
        )


@router.post("/clear-history", status_code=status.HTTP_204_NO_CONTENT)
def clear_export_history(
    project_id: int,
    current_user: User = Depends(security.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Clear all export files for a project.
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
    
    # Delete all matching files
    safe_project_name = "".join(c for c in project.name if c.isalnum() or c in (' ', '-', '_')).replace(' ', '_')
    deleted_count = 0
    
    for filepath in ExportService.EXPORT_DIR.glob(f"{safe_project_name}_*.sql"):
        try:
            os.remove(filepath)
            deleted_count += 1
        except Exception as e:
            print(f"Error deleting {filepath}: {e}")
    
    return None