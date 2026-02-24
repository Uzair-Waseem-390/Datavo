"""Add projects table

Revision ID: 7b8dba159e4d
Revises: 454ae15b9f19
Create Date: 2026-02-24 23:16:12.520211

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '7b8dba159e4d'
down_revision: Union[str, Sequence[str], None] = '454ae15b9f19'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create projects table
    op.create_table(
        'projects',
        sa.Column('project_id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('phase', sa.String(), nullable=False, server_default='PHASE_ELICITATION'),
        sa.Column('structured_state', sa.JSON(), nullable=False, server_default='{}'),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.Column('updated_at', sa.DateTime(), nullable=True),
        
        sa.PrimaryKeyConstraint('project_id')
    )
    
    # Create indexes
    op.create_index('ix_projects_project_id', 'projects', ['project_id'], unique=False)
    op.create_index('ix_projects_user_id', 'projects', ['user_id'], unique=False)
    op.create_index('ix_projects_phase', 'projects', ['phase'], unique=False)
    
    # Add foreign key constraint
    op.create_foreign_key(
        'fk_projects_user_id_users',
        'projects', 'users',
        ['user_id'], ['user_id'],
        ondelete='CASCADE'
    )


def downgrade() -> None:
    # Drop foreign key first
    op.drop_constraint('fk_projects_user_id_users', 'projects', type_='foreignkey')
    
    # Drop indexes
    op.drop_index('ix_projects_phase', table_name='projects')
    op.drop_index('ix_projects_user_id', table_name='projects')
    op.drop_index('ix_projects_project_id', table_name='projects')
    
    # Drop table
    op.drop_table('projects')