from typing import List, Dict, Any, Optional
from datetime import datetime
import re


class SQLGenerator:
    """Generate SQL for different database dialects"""
    
    # PostgreSQL data type mappings
    POSTGRESQL_TYPES = {
        "INTEGER": "INTEGER",
        "INT": "INTEGER",
        "BIGINT": "BIGINT",
        "SMALLINT": "SMALLINT",
        "VARCHAR": "VARCHAR",
        "CHAR": "CHAR",
        "TEXT": "TEXT",
        "BOOLEAN": "BOOLEAN",
        "BOOL": "BOOLEAN",
        "DATE": "DATE",
        "DATETIME": "TIMESTAMP",
        "TIMESTAMP": "TIMESTAMP",
        "TIME": "TIME",
        "FLOAT": "FLOAT",
        "DOUBLE": "DOUBLE PRECISION",
        "DECIMAL": "DECIMAL",
        "NUMERIC": "NUMERIC",
        "JSON": "JSONB",
        "JSONB": "JSONB",
        "UUID": "UUID",
        "BLOB": "BYTEA",
        "BYTEA": "BYTEA"
    }
    
    # MySQL data type mappings
    MYSQL_TYPES = {
        "INTEGER": "INT",
        "INT": "INT",
        "BIGINT": "BIGINT",
        "SMALLINT": "SMALLINT",
        "VARCHAR": "VARCHAR",
        "CHAR": "CHAR",
        "TEXT": "TEXT",
        "BOOLEAN": "BOOLEAN",
        "BOOL": "BOOLEAN",
        "DATE": "DATE",
        "DATETIME": "DATETIME",
        "TIMESTAMP": "TIMESTAMP",
        "TIME": "TIME",
        "FLOAT": "FLOAT",
        "DOUBLE": "DOUBLE",
        "DECIMAL": "DECIMAL",
        "NUMERIC": "DECIMAL",
        "JSON": "JSON",
        "UUID": "CHAR(36)",
        "BLOB": "BLOB",
        "BYTEA": "BLOB"
    }
    
    # SQLite data type mappings
    SQLITE_TYPES = {
        "INTEGER": "INTEGER",
        "INT": "INTEGER",
        "BIGINT": "INTEGER",
        "SMALLINT": "INTEGER",
        "VARCHAR": "TEXT",
        "CHAR": "TEXT",
        "TEXT": "TEXT",
        "BOOLEAN": "INTEGER",
        "BOOL": "INTEGER",
        "DATE": "TEXT",
        "DATETIME": "TEXT",
        "TIMESTAMP": "TEXT",
        "TIME": "TEXT",
        "FLOAT": "REAL",
        "DOUBLE": "REAL",
        "DECIMAL": "REAL",
        "NUMERIC": "REAL",
        "JSON": "TEXT",
        "UUID": "TEXT",
        "BLOB": "BLOB",
        "BYTEA": "BLOB"
    }
    
    @classmethod
    def map_type(cls, db_type: str, dialect: str) -> str:
        """Map a generic type to database-specific type"""
        # Extract base type and parameters (e.g., VARCHAR(255) -> VARCHAR)
        base_type = re.sub(r'\(.*\)', '', db_type).upper().strip()
        params = re.search(r'\((.*)\)', db_type)
        params_str = f"({params.group(1)})" if params else ""
        
        type_map = {
            "postgresql": cls.POSTGRESQL_TYPES,
            "mysql": cls.MYSQL_TYPES,
            "sqlite": cls.SQLITE_TYPES
        }.get(dialect, cls.POSTGRESQL_TYPES)
        
        mapped_base = type_map.get(base_type, base_type)
        
        # Handle special cases
        if dialect == "postgresql" and base_type == "VARCHAR" and not params:
            return "TEXT"
        if dialect == "mysql" and base_type == "VARCHAR" and not params:
            return "VARCHAR(255)"
        
        return f"{mapped_base}{params_str}"
    
    @classmethod
    def generate_postgresql(
        cls,
        tables: List[Dict[str, Any]],
        include_drop: bool = False,
        include_create: bool = True,
        include_indexes: bool = True,
        include_foreign_keys: bool = True
    ) -> str:
        """Generate PostgreSQL SQL"""
        lines = [
            "-- ======================================================",
            "-- PostgreSQL Database Schema",
            f"-- Generated: {datetime.utcnow().isoformat()}",
            "-- ======================================================",
            ""
        ]
        
        # Enable UUID extension if needed
        lines.append("-- Enable UUID extension if not already enabled")
        lines.append("CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";")
        lines.append("")
        
        for table_data in tables:
            table_name = table_data["table_name"]
            schema = table_data["schema"]
            columns = schema.get("columns", [])
            primary_key = schema.get("primary_key")
            foreign_keys = schema.get("foreign_keys", [])
            indexes = schema.get("indexes", [])
            
            # Drop statement
            if include_drop:
                lines.append(f"-- Drop table if exists")
                lines.append(f"DROP TABLE IF EXISTS {table_name} CASCADE;")
                lines.append("")
            
            if include_create:
                # Create table
                lines.append(f"-- Table: {table_name}")
                if table_data.get("table_description"):
                    lines.append(f"-- Description: {table_data['table_description']}")
                lines.append(f"CREATE TABLE {table_name} (")
                
                # Columns
                column_lines = []
                for col in columns:
                    col_name = col["name"]
                    col_type = cls.map_type(col["type"], "postgresql")
                    nullable = "NOT NULL" if not col.get("nullable", True) else ""
                    default = f"DEFAULT {col['default']}" if col.get("default") is not None else ""
                    unique = "UNIQUE" if col.get("unique") else ""
                    
                    col_def = f"    {col_name} {col_type}"
                    if nullable:
                        col_def += f" {nullable}"
                    if unique:
                        col_def += f" {unique}"
                    if default:
                        col_def += f" {default}"
                    column_lines.append(col_def)
                
                # Primary key
                if primary_key:
                    if isinstance(primary_key, list):
                        pk_cols = ", ".join(primary_key)
                    else:
                        pk_cols = primary_key
                    column_lines.append(f"    PRIMARY KEY ({pk_cols})")
                
                # Foreign keys (inline for PostgreSQL)
                if include_foreign_keys and foreign_keys:
                    for fk in foreign_keys:
                        fk_def = f"    FOREIGN KEY ({fk['column']}) REFERENCES {fk['references_table']}({fk['references_column']})"
                        if fk.get('on_delete'):
                            fk_def += f" ON DELETE {fk['on_delete']}"
                        if fk.get('on_update'):
                            fk_def += f" ON UPDATE {fk['on_update']}"
                        column_lines.append(fk_def)
                
                lines.append(",\n".join(column_lines))
                lines.append(");")
                lines.append("")
                
                # Comments
                for col in columns:
                    if col.get("description"):
                        lines.append(f"COMMENT ON COLUMN {table_name}.{col['name']} IS '{col['description']}';")
                if table_data.get("table_description"):
                    lines.append(f"COMMENT ON TABLE {table_name} IS '{table_data['table_description']}';")
                lines.append("")
            
            # Indexes
            if include_indexes and indexes:
                for idx in indexes:
                    idx_name = idx.get('name', f"idx_{table_name}_{'_'.join(idx['columns'])}")
                    unique = "UNIQUE " if idx.get('unique') else ""
                    columns = ", ".join(idx['columns'])
                    lines.append(f"CREATE {unique}INDEX {idx_name} ON {table_name} ({columns});")
                lines.append("")
        
        return "\n".join(lines)
    
    @classmethod
    def generate_mysql(
        cls,
        tables: List[Dict[str, Any]],
        include_drop: bool = False,
        include_create: bool = True,
        include_indexes: bool = True,
        include_foreign_keys: bool = True
    ) -> str:
        """Generate MySQL SQL"""
        lines = [
            "-- ======================================================",
            "-- MySQL Database Schema",
            f"-- Generated: {datetime.utcnow().isoformat()}",
            "-- ======================================================",
            "",
            "SET FOREIGN_KEY_CHECKS = 0;",
            ""
        ]
        
        for table_data in tables:
            table_name = table_data["table_name"]
            schema = table_data["schema"]
            columns = schema.get("columns", [])
            primary_key = schema.get("primary_key")
            foreign_keys = schema.get("foreign_keys", [])
            indexes = schema.get("indexes", [])
            
            # Drop statement
            if include_drop:
                lines.append(f"-- Drop table if exists")
                lines.append(f"DROP TABLE IF EXISTS {table_name};")
                lines.append("")
            
            if include_create:
                # Create table
                lines.append(f"-- Table: {table_name}")
                if table_data.get("table_description"):
                    lines.append(f"-- Description: {table_data['table_description']}")
                lines.append(f"CREATE TABLE {table_name} (")
                
                # Columns
                column_lines = []
                for col in columns:
                    col_name = col["name"]
                    col_type = cls.map_type(col["type"], "mysql")
                    nullable = "NOT NULL" if not col.get("nullable", True) else "NULL"
                    default = f"DEFAULT {col['default']}" if col.get("default") is not None else ""
                    unique = "UNIQUE" if col.get("unique") else ""
                    auto_increment = "AUTO_INCREMENT" if col.get("primary_key") and col["type"].upper() in ["INTEGER", "INT", "BIGINT"] else ""
                    
                    col_def = f"    {col_name} {col_type}"
                    if nullable:
                        col_def += f" {nullable}"
                    if unique:
                        col_def += f" {unique}"
                    if auto_increment:
                        col_def += f" {auto_increment}"
                    if default:
                        col_def += f" {default}"
                    column_lines.append(col_def)
                
                # Primary key
                if primary_key:
                    if isinstance(primary_key, list):
                        pk_cols = ", ".join(primary_key)
                    else:
                        pk_cols = primary_key
                    column_lines.append(f"    PRIMARY KEY ({pk_cols})")
                
                # Foreign keys (inline for MySQL)
                if include_foreign_keys and foreign_keys:
                    for fk in foreign_keys:
                        fk_def = f"    CONSTRAINT fk_{table_name}_{fk['column']} FOREIGN KEY ({fk['column']}) REFERENCES {fk['references_table']}({fk['references_column']})"
                        if fk.get('on_delete'):
                            fk_def += f" ON DELETE {fk['on_delete']}"
                        if fk.get('on_update'):
                            fk_def += f" ON UPDATE {fk['on_update']}"
                        column_lines.append(fk_def)
                
                lines.append(",\n".join(column_lines))
                lines.append(f") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;")
                lines.append("")
            
            # Indexes
            if include_indexes and indexes:
                for idx in indexes:
                    idx_name = idx.get('name', f"idx_{table_name}_{'_'.join(idx['columns'])}")
                    unique = "UNIQUE " if idx.get('unique') else ""
                    columns = ", ".join(idx['columns'])
                    lines.append(f"CREATE {unique}INDEX {idx_name} ON {table_name} ({columns});")
                lines.append("")
        
        lines.append("SET FOREIGN_KEY_CHECKS = 1;")
        return "\n".join(lines)
    
    @classmethod
    def generate_sqlite(
        cls,
        tables: List[Dict[str, Any]],
        include_drop: bool = False,
        include_create: bool = True,
        include_indexes: bool = True,
        include_foreign_keys: bool = True
    ) -> str:
        """Generate SQLite SQL"""
        lines = [
            "-- ======================================================",
            "-- SQLite Database Schema",
            f"-- Generated: {datetime.utcnow().isoformat()}",
            "-- ======================================================",
            "",
            "PRAGMA foreign_keys = ON;",
            ""
        ]
        
        for table_data in tables:
            table_name = table_data["table_name"]
            schema = table_data["schema"]
            columns = schema.get("columns", [])
            primary_key = schema.get("primary_key")
            foreign_keys = schema.get("foreign_keys", [])
            indexes = schema.get("indexes", [])
            
            # Drop statement
            if include_drop:
                lines.append(f"-- Drop table if exists")
                lines.append(f"DROP TABLE IF EXISTS {table_name};")
                lines.append("")
            
            if include_create:
                # Create table
                lines.append(f"-- Table: {table_name}")
                if table_data.get("table_description"):
                    lines.append(f"-- Description: {table_data['table_description']}")
                lines.append(f"CREATE TABLE {table_name} (")
                
                # Columns
                column_lines = []
                for col in columns:
                    col_name = col["name"]
                    col_type = cls.map_type(col["type"], "sqlite")
                    nullable = "NOT NULL" if not col.get("nullable", True) else ""
                    default = f"DEFAULT {col['default']}" if col.get("default") is not None else ""
                    unique = "UNIQUE" if col.get("unique") else ""
                    
                    col_def = f"    {col_name} {col_type}"
                    if nullable:
                        col_def += f" {nullable}"
                    if unique:
                        col_def += f" {unique}"
                    if default:
                        col_def += f" {default}"
                    column_lines.append(col_def)
                
                # Primary key
                if primary_key:
                    if isinstance(primary_key, list):
                        pk_cols = ", ".join(primary_key)
                    else:
                        pk_cols = primary_key
                    column_lines.append(f"    PRIMARY KEY ({pk_cols})")
                
                # Foreign keys (SQLite requires them to be at the end)
                if include_foreign_keys and foreign_keys:
                    for fk in foreign_keys:
                        fk_def = f"    FOREIGN KEY ({fk['column']}) REFERENCES {fk['references_table']}({fk['references_column']})"
                        if fk.get('on_delete'):
                            fk_def += f" ON DELETE {fk['on_delete']}"
                        if fk.get('on_update'):
                            fk_def += f" ON UPDATE {fk['on_update']}"
                        column_lines.append(fk_def)
                
                lines.append(",\n".join(column_lines))
                lines.append(");")
                lines.append("")
            
            # Indexes
            if include_indexes and indexes:
                for idx in indexes:
                    idx_name = idx.get('name', f"idx_{table_name}_{'_'.join(idx['columns'])}")
                    unique = "UNIQUE " if idx.get('unique') else ""
                    columns = ", ".join(idx['columns'])
                    lines.append(f"CREATE {unique}INDEX {idx_name} ON {table_name} ({columns});")
                lines.append("")
        
        return "\n".join(lines)
    
    @classmethod
    def generate(
        cls,
        dialect: str,
        tables: List[Dict[str, Any]],
        include_drop: bool = False,
        include_create: bool = True,
        include_indexes: bool = True,
        include_foreign_keys: bool = True
    ) -> str:
        """Generate SQL for the specified dialect"""
        generators = {
            "postgresql": cls.generate_postgresql,
            "mysql": cls.generate_mysql,
            "sqlite": cls.generate_sqlite
        }
        
        generator = generators.get(dialect)
        if not generator:
            raise ValueError(f"Unsupported dialect: {dialect}")
        
        return generator(
            tables,
            include_drop=include_drop,
            include_create=include_create,
            include_indexes=include_indexes,
            include_foreign_keys=include_foreign_keys
        )