import React from 'react';
import { PHASE_DISPLAY_NAMES, PHASE_COLORS } from '../../constants/phases';

// Dot color per phase family
const PHASE_DOTS = {
    PHASE_ELICITATION:       'bg-amber-400',
    PHASE_SRS_GENERATION:    'bg-blue-400',
    PHASE_SRS_REVIEW:        'bg-blue-400',
    PHASE_SCHEMA_PLANNING:   'bg-violet-400',
    PHASE_SCHEMA_GENERATION: 'bg-violet-400',
    PHASE_SCHEMA_REVIEW:     'bg-violet-400',
    PHASE_FINALIZED:         'bg-emerald-400',
};

const ProjectStatus = ({ phase }) => {
    const dotClass = PHASE_DOTS[phase] || 'bg-neutral-300';

    return (
        <span
            className={[
                'inline-flex items-center gap-1.5',
                'px-2.5 py-1 rounded-full text-xs font-medium',
                'border',
                PHASE_COLORS[phase] || 'bg-stone-100 border-stone-200 text-stone-600',
            ].join(' ')}
        >
            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotClass}`} />
            {PHASE_DISPLAY_NAMES[phase] || phase}
        </span>
    );
};

export default ProjectStatus;







// // src/components/project/ProjectStatus.jsx
// import React from 'react';
// import { PHASE_DISPLAY_NAMES, PHASE_COLORS } from '../../constants/phases';

// const ProjectStatus = ({ phase }) => {
//     return (
//         <div className="flex items-center space-x-2">
//             <span className={`px-3 py-1 rounded-full text-xs font-medium ${PHASE_COLORS[phase] || 'bg-gray-100 text-gray-800'}`}>
//                 {PHASE_DISPLAY_NAMES[phase] || phase}
//             </span>
//         </div>
//     );
// };

// export default ProjectStatus;