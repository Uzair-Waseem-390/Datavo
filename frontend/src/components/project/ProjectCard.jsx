import React from 'react';
import Card from '../common/Card';
import ProjectStatus from './ProjectStatus';

const ProjectCard = ({ project, onClick }) => {
    return (
        <Card hover padding="md" onClick={onClick} className="cursor-pointer">
            <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
                <ProjectStatus phase={project.current_phase} />
            </div>
            {project.description && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{project.description}</p>
            )}
            <div className="flex justify-between items-center text-xs text-gray-400">
                <span>Created: {new Date(project.created_at).toLocaleDateString()}</span>
                <span>Updated: {new Date(project.updated_at).toLocaleDateString()}</span>
            </div>
        </Card>
    );
};

export default ProjectCard;