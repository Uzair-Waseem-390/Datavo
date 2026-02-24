from pydantic import BaseModel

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
    foreign_key: str | None


class TableSchemaOutput(BaseModel):
    table_name: str
    columns: list[ColumnItem]




class TableItem(BaseModel):
    name: str
    description: str


class TableListOutput(BaseModel):
    tables: list[TableItem]

class TableRevisionOutput(BaseModel):
    table_name: str
    columns: list[ColumnItem]