"""Add SRS tables

Revision ID: 5715b047879d
Revises: 5678244243e2
Create Date: 2026-02-25 22:41:21.022191

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '5715b047879d'
down_revision: Union[str, Sequence[str], None] = '5678244243e2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade():

    with op.batch_alter_table("srs_versions") as batch_op:

        batch_op.create_foreign_key(
            "fk_srs_versions_project_id_projects",
            "projects",
            ["project_id"],
            ["project_id"],
            ondelete="CASCADE"
        )

        batch_op.create_foreign_key(
            "fk_srs_versions_created_by_users",
            "users",
            ["created_by"],
            ["user_id"]
        )

    with op.batch_alter_table("srs_sections") as batch_op:

        batch_op.create_foreign_key(
            "fk_srs_sections_version_id_srs_versions",
            "srs_versions",
            ["version_id"],
            ["version_id"],
            ondelete="CASCADE"
        )

def downgrade() -> None:
    # Drop foreign keys
    op.drop_constraint('fk_srs_sections_version_id_srs_versions', 'srs_sections', type_='foreignkey')
    op.drop_constraint('fk_srs_versions_created_by_users', 'srs_versions', type_='foreignkey')
    op.drop_constraint('fk_srs_versions_project_id_projects', 'srs_versions', type_='foreignkey')
    
    # Drop indexes
    op.drop_index('ix_srs_sections_section_name', table_name='srs_sections')
    op.drop_index('ix_srs_sections_version_id', table_name='srs_sections')
    op.drop_index('ix_srs_sections_section_id', table_name='srs_sections')
    
    op.drop_index('ix_srs_versions_is_active', table_name='srs_versions')
    op.drop_index('ix_srs_versions_project_id', table_name='srs_versions')
    op.drop_index('ix_srs_versions_version_id', table_name='srs_versions')
    
    # Drop tables
    op.drop_table('srs_sections')
    op.drop_table('srs_versions')