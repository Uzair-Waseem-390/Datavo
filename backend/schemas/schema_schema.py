from pydantic import BaseModel, Field, validator
from datetime import datetime
from typing import List, Optional, Dict, Any, Literal


# ===== Table Plan Schemas =====

class TablePlanItem(BaseModel):
    """Individual table in the plan"""
    name: str = Field(..., min_length=1, max_length=100, description="Table name")
    description: Optional[str] = Field(None, max_length=500, description="Table description")
    table_order: Optional[int] = None


class TablePlanCreate(BaseModel):
    """Create a new table plan (list of tables)"""
    tables: List[TablePlanItem]
    
    @validator('tables')
    def validate_unique_names(cls, v):
        names = [t.name.lower() for t in v]
        if len(names) != len(set(names)):
            raise ValueError("Table names must be unique")
        return v


class TablePlanResponse(BaseModel):
    """Response for table plan"""
    plan_id: int
    project_id: int
    version_number: int
    tables: List[TablePlanItem]
    created_at: datetime
    is_active: bool
    
    class Config:
        from_attributes = True


# ===== Column Schemas =====

class ColumnDefinition(BaseModel):
    """Definition of a database column"""
    name: str = Field(..., min_length=1, max_length=100)
    type: str = Field(..., description="SQL data type")
    nullable: bool = False
    primary_key: bool = False
    unique: bool = False
    default: Optional[Any] = None
    foreign_key: Optional[str] = Field(None, description="table.column format")
    description: Optional[str] = Field(None, max_length=200)


class IndexDefinition(BaseModel):
    """Definition of a database index"""
    name: str
    columns: List[str]
    unique: bool = False


class ForeignKeyDefinition(BaseModel):
    """Definition of a foreign key"""
    column: str
    references_table: str
    references_column: str
    on_delete: Optional[str] = "SET NULL"  # CASCADE, SET NULL, RESTRICT, NO ACTION
    on_update: Optional[str] = "CASCADE"


class TableSchemaDefinition(BaseModel):
    """Complete schema for a single table"""
    table_name: str
    columns: List[ColumnDefinition]
    primary_key: Optional[List[str]] = None  # List of column names that form PK
    foreign_keys: Optional[List[ForeignKeyDefinition]] = None
    indexes: Optional[List[IndexDefinition]] = None
    constraints: Optional[Dict[str, Any]] = None


class TableSchemaResponse(BaseModel):
    """Response for table schema"""
    table_id: int
    table_name: str
    table_description: Optional[str]
    schema: TableSchemaDefinition
    version_number: int
    last_updated_at: datetime
    
    class Config:
        from_attributes = True


# ===== Generation Request/Response Schemas =====

class TableListGenerateResponse(BaseModel):
    """Response from table list generation"""
    tables: List[TablePlanItem]


class TableSchemaGenerateResponse(BaseModel):
    """Response from table schema generation"""
    table_name: str
    columns: List[ColumnDefinition]
    primary_key: Optional[List[str]] = None
    foreign_keys: Optional[List[ForeignKeyDefinition]] = None
    indexes: Optional[List[IndexDefinition]] = None


# ===== Review and Update Schemas =====

class TableUpdateRequest(BaseModel):
    """Request to update a table's schema"""
    table_name: str
    columns: Optional[List[ColumnDefinition]] = None
    change_request: Optional[str] = Field(None, description="Natural language change request")


class TableAddRequest(BaseModel):
    """Request to add a new table"""
    name: str
    description: Optional[str] = None


class SchemaApprovalResponse(BaseModel):
    """Response after schema approval"""
    message: str
    new_phase: str
    total_tables: int
    generated_tables: int


# ===== Progress and Status Schemas =====

class SchemaProgressResponse(BaseModel):
    """Progress of schema generation"""
    project_id: int
    project_phase: str
    plan_version: int
    total_tables: int
    generated_tables: List[str]
    pending_tables: List[str]
    is_complete: bool
    current_plan_id: Optional[int] = None


class SchemaAssemblyResponse(BaseModel):
    """Complete schema assembly"""
    project_id: int
    project_name: str
    plan_version: int
    tables: List[TableSchemaResponse]
    generated_at: datetime
    sql_representation: Optional[str] = None


# ===== Version History Schemas =====

class SchemaVersionResponse(BaseModel):
    """Schema version response"""
    version_id: int
    project_id: int
    version_number: int
    created_at: datetime
    change_summary: Optional[str]
    llm_provider_used: str
    is_active: bool
    table_count: int
    
    class Config:
        from_attributes = True


class SchemaVersionDetailResponse(SchemaVersionResponse):
    """Detailed schema version with snapshot"""
    schema_snapshot: Dict[str, Any]


class SchemaVersionListResponse(BaseModel):
    """List of schema versions"""
    project_id: int
    versions: List[SchemaVersionResponse]
    total: int