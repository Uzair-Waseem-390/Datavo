from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Dict, Any, Optional
import json

from models.user import User
from models.project import Project
from models.srs import SRSVersion, SRSSection
from schemas import srs_schema, project_schema
from ai_agent.ai_main import ai_services


class SRSService:
    """Service for handling SRS generation and review"""
    
    @staticmethod
    def get_or_create_active_version(project: Project, db: Session) -> SRSVersion:
        """
        Get the active SRS version for a project, or create a new one if none exists.
        """
        active_version = db.query(SRSVersion).filter(
            SRSVersion.project_id == project.project_id,
            SRSVersion.is_active == True
        ).first()
        
        if not active_version:
            # Create new version
            active_version = SRSVersion(
                project_id=project.project_id,
                version_number=1,
                created_by=project.user_id,
                change_summary="Initial SRS generation",
                llm_provider_used="gemini",
                is_active=True
            )
            db.add(active_version)
            db.commit()
            db.refresh(active_version)
        
        return active_version
    
    @staticmethod
    def get_section_content(version: SRSVersion, section_name: str, db: Session) -> Optional[SRSSection]:
        """
        Get content for a specific section in a version.
        """
        section = db.query(SRSSection).filter(
            SRSSection.version_id == version.version_id,
            SRSSection.section_name == section_name
        ).first()
        
        return section
    
    @staticmethod
    def store_section(
        version: SRSVersion,
        section_name: str,
        content: str,
        section_order: int,
        db: Session
    ) -> SRSSection:
        """
        Store or update a section in the database.
        """
        # Check if section already exists
        existing = db.query(SRSSection).filter(
            SRSSection.version_id == version.version_id,
            SRSSection.section_name == section_name
        ).first()
        
        if existing:
            # Update existing section
            existing.content = content
            existing.revision_count += 1
            existing.last_updated_at = datetime.utcnow()
            db.add(existing)
            db.commit()
            db.refresh(existing)
            return existing
        else:
            # Create new section
            section = SRSSection(
                version_id=version.version_id,
                section_name=section_name,
                section_order=section_order,
                content=content,
                revision_count=1
            )
            db.add(section)
            db.commit()
            db.refresh(section)
            return section
    
    @staticmethod
    def generate_section(
        project: Project,
        section_name: str,
        section_order: int,
        user: User,
        db: Session
    ) -> SRSSection:
        """
        Generate a single SRS section using AI.
        """
        # Get or create active version
        version = SRSService.get_or_create_active_version(project, db)
        
        # Prepare input for AI
        structured_state = project.structured_state
        
        # Create a summary of what's been generated so far to maintain context
        generated_sections = db.query(SRSSection).filter(
            SRSSection.version_id == version.version_id
        ).order_by(SRSSection.section_order).all()
        
        context = ""
        if generated_sections:
            context = "Previously generated sections:\n"
            for s in generated_sections:
                context += f"- {s.section_name}\n"
        
        # Prepare user message for AI
        user_message = f"""
Generate the '{section_name}' section for the SRS document.

Section Description: {next((s['description'] for s in srs_schema.SRS_SECTIONS if s['name'] == section_name), '')}

{context}

Use the following structured requirements as the source of truth:
{json.dumps(structured_state, indent=2)}

Generate ONLY this section. Be comprehensive but concise.
"""
        
        # Call AI service
        ai_result = ai_services(
            user_id=user.user_id,
            project_phase="srs_generation",
            user_message=user_message,
            current_structure_state=structured_state,
            db=db
        )
        
        # Check for AI error
        if isinstance(ai_result, dict) and "error" in ai_result:
            raise Exception(ai_result["error"])
        
        # Store the section
        section = SRSService.store_section(
            version=version,
            section_name=section_name,
            content=ai_result.content,
            section_order=section_order,
            db=db
        )
        
        return section
    
    @staticmethod
    def generate_all_sections(
        project: Project,
        user: User,
        db: Session
    ) -> List[SRSSection]:
        """
        Generate all SRS sections one by one.
        """
        generated_sections = []
        
        for section_info in srs_schema.SRS_SECTIONS:
            # Check if section already exists
            version = SRSService.get_or_create_active_version(project, db)
            existing = SRSService.get_section_content(version, section_info["name"], db)
            
            if not existing:
                # Generate the section
                section = SRSService.generate_section(
                    project=project,
                    section_name=section_info["name"],
                    section_order=section_info["order"],
                    user=user,
                    db=db
                )
                generated_sections.append(section)
        
        return generated_sections
    
    @staticmethod
    def revise_section(
        project: Project,
        section_name: str,
        change_request: str,
        user: User,
        db: Session
    ) -> SRSSection:
        """
        Revise a specific SRS section based on user feedback.
        """
        # Get active version
        version = SRSService.get_or_create_active_version(project, db)
        
        # Get existing section content
        existing_section = SRSService.get_section_content(version, section_name, db)
        if not existing_section:
            raise ValueError(f"Section '{section_name}' not found")
        
        # Get all other sections for context
        other_sections = db.query(SRSSection).filter(
            SRSSection.version_id == version.version_id,
            SRSSection.section_name != section_name
        ).all()
        
        context = "Other sections in this SRS:\n"
        for s in other_sections:
            context += f"\n--- {s.section_name} ---\n{s.content[:200]}...\n"
        
        # Prepare user message for AI
        user_message = f"""
Revise the '{section_name}' section of the SRS document.

Current content:
{existing_section.content}

Change requested by user:
{change_request}

{context}

Structured requirements (source of truth):
{json.dumps(project.structured_state, indent=2)}

Generate the updated content for ONLY this section. Ensure consistency with other sections.
"""
        
        # Call AI service
        ai_result = ai_services(
            user_id=user.user_id,
            project_phase="srs_revision",
            user_message=user_message,
            current_structure_state=project.structured_state,
            db=db
        )
        
        # Check for AI error
        if isinstance(ai_result, dict) and "error" in ai_result:
            raise Exception(ai_result["error"])
        
        # Update the section
        updated_section = SRSService.store_section(
            version=version,
            section_name=section_name,
            content=ai_result.updated_content,
            section_order=existing_section.section_order,
            db=db
        )
        
        return updated_section
    
    @staticmethod
    def approve_srs(project: Project, db: Session) -> Project:
        """
        Approve the SRS and move to schema planning phase.
        """
        project.phase = project_schema.ProjectPhase.PHASE_SCHEMA_PLANNING
        project.updated_at = datetime.utcnow()
        db.add(project)
        db.commit()
        db.refresh(project)
        
        return project
    
    @staticmethod
    def create_new_version(project: Project, change_summary: str, user: User, db: Session) -> SRSVersion:
        """
        Create a new version of the SRS (deactivate old one).
        """
        # Deactivate current active version
        current_active = db.query(SRSVersion).filter(
            SRSVersion.project_id == project.project_id,
            SRSVersion.is_active == True
        ).first()
        
        if current_active:
            current_active.is_active = False
            db.add(current_active)
        
        # Get next version number
        max_version = db.query(SRSVersion).filter(
            SRSVersion.project_id == project.project_id
        ).count()
        
        new_version_number = max_version + 1
        
        # Create new version
        new_version = SRSVersion(
            project_id=project.project_id,
            version_number=new_version_number,
            created_by=user.user_id,
            change_summary=change_summary,
            llm_provider_used="gemini",
            is_active=True
        )
        
        db.add(new_version)
        db.commit()
        db.refresh(new_version)
        
        return new_version
    
    @staticmethod
    def get_srs_progress(project: Project, db: Session) -> srs_schema.SRSProgressResponse:
        """
        Get the current progress of SRS generation.
        """
        active_version = SRSService.get_or_create_active_version(project, db)
        
        generated_sections = db.query(SRSSection).filter(
            SRSSection.version_id == active_version.version_id
        ).all()
        
        generated_names = [s.section_name for s in generated_sections]
        
        all_sections = srs_schema.SRS_SECTION_NAMES
        remaining = [s for s in all_sections if s not in generated_names]
        
        return srs_schema.SRSProgressResponse(
            project_id=project.project_id,
            project_phase=project.phase,
            total_sections=len(all_sections),
            generated_sections=generated_names,
            remaining_sections=remaining,
            is_complete=len(remaining) == 0,
            current_version=active_version.version_number,
            active_version_id=active_version.version_id
        )
    
    @staticmethod
    def assemble_srs(project: Project, db: Session) -> srs_schema.SRSAssemblyResponse:
        """
        Assemble all sections into a complete SRS document.
        """
        active_version = SRSService.get_or_create_active_version(project, db)
        
        sections = db.query(SRSSection).filter(
            SRSSection.version_id == active_version.version_id
        ).order_by(SRSSection.section_order).all()
        
        return srs_schema.SRSAssemblyResponse(
            project_id=project.project_id,
            project_name=project.name,
            version_number=active_version.version_number,
            sections=sections,
            generated_at=datetime.utcnow()
        )
    
    @staticmethod
    def get_version_history(project: Project, db: Session) -> srs_schema.SRSVersionListResponse:
        """
        Get all versions of SRS for a project.
        """
        versions = db.query(SRSVersion).filter(
            SRSVersion.project_id == project.project_id
        ).order_by(SRSVersion.version_number.desc()).all()
        
        return srs_schema.SRSVersionListResponse(
            project_id=project.project_id,
            versions=versions,
            total=len(versions)
        )
    
    @staticmethod
    def rollback_to_version(project: Project, version_id: int, user: User, db: Session) -> SRSVersion:
        """
        Rollback to a previous version (creates a new version with old content).
        """
        # Get the version to rollback to
        target_version = db.query(SRSVersion).filter(
            SRSVersion.version_id == version_id,
            SRSVersion.project_id == project.project_id
        ).first()
        
        if not target_version:
            raise ValueError(f"Version {version_id} not found")
        
        # Create new version with same sections
        change_summary = f"Rollback to version {target_version.version_number}"
        new_version = SRSService.create_new_version(project, change_summary, user, db)
        
        # Copy all sections from target version
        sections = db.query(SRSSection).filter(
            SRSSection.version_id == target_version.version_id
        ).all()
        
        for section in sections:
            new_section = SRSSection(
                version_id=new_version.version_id,
                section_name=section.section_name,
                section_order=section.section_order,
                content=section.content,
                revision_count=1
            )
            db.add(new_section)
        
        db.commit()
        db.refresh(new_version)
        
        return new_version