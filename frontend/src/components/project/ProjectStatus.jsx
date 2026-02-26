// src/components/project/ProjectStatus.jsx
import React from 'react';
import { PHASE_DISPLAY_NAMES, PHASE_COLORS } from '../../constants/phases';

const ProjectStatus = ({ phase }) => {
    return (
        <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${PHASE_COLORS[phase] || 'bg-gray-100 text-gray-800'}`}>
                {PHASE_DISPLAY_NAMES[phase] || phase}
            </span>
        </div>
    );
};

export default ProjectStatus;