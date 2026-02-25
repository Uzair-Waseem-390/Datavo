from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional, Dict, Any, Literal


# Supported database dialects
DatabaseDialect = Literal["postgresql", "mysql", "sqlite"]


class ExportRequest(BaseModel):
    """Request to export schema in a specific dialect"""
    dialect: DatabaseDialect = Field(..., description="Target database dialect")
    include_drop_statements: bool = Field(False, description="Include DROP TABLE IF EXISTS statements")
    include_create_statements: bool = Field(True, description="Include CREATE TABLE statements")
    include_indexes: bool = Field(True, description="Include index definitions")
    include_foreign_keys: bool = Field(True, description="Include foreign key constraints")


class ExportResponse(BaseModel):
    """Response with generated SQL"""
    project_id: int
    project_name: str
    dialect: str
    sql: str
    table_count: int
    generated_at: datetime
    download_url: Optional[str] = None


class ExportFormat(BaseModel):
    """Available export formats"""
    name: str
    dialect: str
    description: str
    file_extension: str


class ExportHistoryItem(BaseModel):
    """Item in export history"""
    export_id: int
    project_id: int
    dialect: str
    exported_at: datetime
    table_count: int
    file_size: Optional[int] = None
    download_url: Optional[str] = None


class ExportHistoryResponse(BaseModel):
    """Export history response"""
    project_id: int
    exports: List[ExportHistoryItem]
    total: int