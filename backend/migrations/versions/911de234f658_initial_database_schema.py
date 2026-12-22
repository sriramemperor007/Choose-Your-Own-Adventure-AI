"""Initial database schema

Revision ID: 911de234f658
Revises: 
Create Date: 2026-12-22 13:23:58.812252

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# Revision identifiers
revision: str = "911de234f658"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    # Create stories table
    op.create_table(
        "stories",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(), nullable=True),
        sa.Column("session_id", sa.String(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=True
        ),
        sa.PrimaryKeyConstraint("id")
    )

    op.create_index("ix_stories_id", "stories", ["id"])
    op.create_index("ix_stories_title", "stories", ["title"])
    op.create_index("ix_stories_session_id", "stories", ["session_id"])


    # Create story_nodes table
    op.create_table(
        "story_nodes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("story_id", sa.Integer(), nullable=True),
        sa.Column("content", sa.String(), nullable=True),
        sa.Column("is_root", sa.Boolean(), nullable=True),
        sa.Column("is_ending", sa.Boolean(), nullable=True),
        sa.Column("is_winning_ending", sa.Boolean(), nullable=True),
        sa.Column("options", sa.JSON(), nullable=True),
        sa.ForeignKeyConstraint(["story_id"], ["stories.id"]),
        sa.PrimaryKeyConstraint("id")
    )

    op.create_index("ix_story_nodes_id", "story_nodes", ["id"])
    op.create_index(
        "ix_story_nodes_story_id",
        "story_nodes",
        ["story_id"]
    )


    # Create story_jobs table
    op.create_table(
        "story_jobs",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("job_id", sa.String(), nullable=True),
        sa.Column("session_id", sa.String(), nullable=True),
        sa.Column("theme", sa.String(), nullable=True),
        sa.Column("status", sa.String(), nullable=True),
        sa.Column("story_id", sa.Integer(), nullable=True),
        sa.Column("error", sa.String(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=True
        ),
        sa.Column(
            "completed_at",
            sa.DateTime(timezone=True),
            nullable=True
        ),
        sa.PrimaryKeyConstraint("id")
    )

    op.create_index("ix_story_jobs_id", "story_jobs", ["id"])
    op.create_index(
        "ix_story_jobs_job_id",
        "story_jobs",
        ["job_id"],
        unique=True
    )
    op.create_index(
        "ix_story_jobs_session_id",
        "story_jobs",
        ["session_id"]
    )


def downgrade() -> None:

    # Drop tables in reverse dependency order
    op.drop_index("ix_story_jobs_session_id", table_name="story_jobs")
    op.drop_index("ix_story_jobs_job_id", table_name="story_jobs")
    op.drop_index("ix_story_jobs_id", table_name="story_jobs")
    op.drop_table("story_jobs")

    op.drop_index("ix_story_nodes_story_id", table_name="story_nodes")
    op.drop_index("ix_story_nodes_id", table_name="story_nodes")
    op.drop_table("story_nodes")

    op.drop_index("ix_stories_session_id", table_name="stories")
    op.drop_index("ix_stories_title", table_name="stories")
    op.drop_index("ix_stories_id", table_name="stories")
    op.drop_table("stories")
