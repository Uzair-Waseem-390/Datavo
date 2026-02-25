"""Add schema tables

Revision ID: 46d8cc347e0b
Revises: 5715b047879d
Create Date: 2026-02-25 23:30:52.718792

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '46d8cc347e0b'
down_revision: Union[str, Sequence[str], None] = '5715b047879d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():

    # -------------------------------
    # schema_plans table
    # -------------------------------
    with op.batch_alter_table("schema_plans") as batch_op:

        batch_op.create_foreign_key(
            "fk_schema_plans_project_id_projects",
            "projects",
            ["project_id"],
            ["project_id"],
            ondelete="CASCADE"
        )

        batch_op.create_foreign_key(
            "fk_schema_plans_created_by_users",
            "users",
            ["created_by"],
            ["user_id"]
        )

    # -------------------------------
    # tables table
    # -------------------------------
    with op.batch_alter_table("tables") as batch_op:

        batch_op.create_foreign_key(
            "fk_tables_plan_id_schema_plans",
            "schema_plans",
            ["plan_id"],
            ["plan_id"],
            ondelete="CASCADE"
        )

    # -------------------------------
    # table_schemas table
    # -------------------------------
    with op.batch_alter_table("table_schemas") as batch_op:

        batch_op.create_foreign_key(
            "fk_table_schemas_table_id_tables",
            "tables",
            ["table_id"],
            ["table_id"],
            ondelete="CASCADE"
        )

    # -------------------------------
    # schema_versions table
    # -------------------------------
    with op.batch_alter_table("schema_versions") as batch_op:

        batch_op.create_foreign_key(
            "fk_schema_versions_project_id_projects",
            "projects",
            ["project_id"],
            ["project_id"],
            ondelete="CASCADE"
        )

        batch_op.create_foreign_key(
            "fk_schema_versions_created_by_users",
            "users",
            ["created_by"],
            ["user_id"]
        )


def downgrade() -> None:
    # Drop foreign keys
    op.drop_constraint('fk_schema_versions_created_by_users', 'schema_versions', type_='foreignkey')
    op.drop_constraint('fk_schema_versions_project_id_projects', 'schema_versions', type_='foreignkey')
    op.drop_constraint('fk_table_schemas_table_id_tables', 'table_schemas', type_='foreignkey')
    op.drop_constraint('fk_tables_plan_id_schema_plans', 'tables', type_='foreignkey')
    op.drop_constraint('fk_schema_plans_created_by_users', 'schema_plans', type_='foreignkey')
    op.drop_constraint('fk_schema_plans_project_id_projects', 'schema_plans', type_='foreignkey')
    
    # Drop indexes
    op.drop_index('ix_schema_versions_is_active', table_name='schema_versions')
    op.drop_index('ix_schema_versions_project_id', table_name='schema_versions')
    op.drop_index('ix_schema_versions_version_id', table_name='schema_versions')
    
    op.drop_index('ix_table_schemas_table_id', table_name='table_schemas')
    op.drop_index('ix_table_schemas_schema_id', table_name='table_schemas')
    
    op.drop_index('ix_tables_name', table_name='tables')
    op.drop_index('ix_tables_plan_id', table_name='tables')
    op.drop_index('ix_tables_table_id', table_name='tables')
    
    op.drop_index('ix_schema_plans_is_active', table_name='schema_plans')
    op.drop_index('ix_schema_plans_project_id', table_name='schema_plans')
    op.drop_index('ix_schema_plans_plan_id', table_name='schema_plans')
    
    # Drop tables
    op.drop_table('schema_versions')
    op.drop_table('table_schemas')
    op.drop_table('tables')
    op.drop_table('schema_plans')