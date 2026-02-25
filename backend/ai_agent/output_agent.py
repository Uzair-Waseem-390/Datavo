from pydantic import BaseModel
from typing import List, Optional, Any


class ElicitationOutput(BaseModel):
    updated_state: dict
    open_questions: list[str]
    is_complete: bool


class SRSSectionOutput(BaseModel):
    section_title: str
    content: str


class SRSRevisionOutput(BaseModel):
    section_title: str
    updated_content: str


class ColumnItem(BaseModel):
    name: str
    type: str
    nullable: bool
    primary_key: bool
    foreign_key: Optional[str] = None


class ForeignKeyItem(BaseModel):
    column: str
    references_table: str
    references_column: str
    on_delete: Optional[str] = "SET NULL"
    on_update: Optional[str] = "CASCADE"


class IndexItem(BaseModel):
    name: str
    columns: List[str]
    unique: bool = False


class TableSchemaOutput(BaseModel):
    table_name: str
    columns: List[ColumnItem]
    primary_key: Optional[List[str]] = None  # List of column names that form the PK
    foreign_keys: Optional[List[ForeignKeyItem]] = None
    indexes: Optional[List[IndexItem]] = None


class TableItem(BaseModel):
    name: str
    description: str


class TableListOutput(BaseModel):
    tables: List[TableItem]


class TableRevisionOutput(BaseModel):
    table_name: str
    columns: List[ColumnItem]
    primary_key: Optional[List[str]] = None
    foreign_keys: Optional[List[ForeignKeyItem]] = None
    indexes: Optional[List[IndexItem]] = None