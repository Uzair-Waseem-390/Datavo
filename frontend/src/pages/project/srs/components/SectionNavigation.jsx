import React from 'react';
import { SRS_SECTIONS } from '../../../../constants/srsSections';

const SectionNavigation = ({ sections, currentSection, onSelectSection }) => {
    const generatedNames = sections.map(s => s.section_name);
    const generatedCount = generatedNames.length;

    return (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm">
            {/* Header */}
            <div className="px-4 py-3 bg-neutral-950 flex items-center justify-between">
                <div>
                    <p className="text-xs font-semibold text-white tracking-tight">SRS Sections</p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                        {generatedCount} of {SRS_SECTIONS.length} generated
                    </p>
                </div>
                {/* Mini progress ring */}
                <div className="relative w-8 h-8 flex-shrink-0">
                    <svg width="32" height="32" viewBox="0 0 32 32" className="-rotate-90">
                        <circle cx="16" cy="16" r="12" stroke="rgba(255,255,255,0.1)" strokeWidth="2.5" fill="none"/>
                        <circle
                            cx="16" cy="16" r="12"
                            stroke="#ffffff"
                            strokeWidth="2.5"
                            fill="none"
                            strokeDasharray={`${2 * Math.PI * 12}`}
                            strokeDashoffset={`${2 * Math.PI * 12 * (1 - generatedCount / SRS_SECTIONS.length)}`}
                            strokeLinecap="round"
                            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                        />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">
                        {Math.round((generatedCount / SRS_SECTIONS.length) * 100)}
                    </span>
                </div>
            </div>

            {/* Section list */}
            <div className="divide-y divide-stone-100 max-h-[500px] overflow-y-auto">
                {SRS_SECTIONS.map((section, idx) => {
                    const isGenerated = generatedNames.includes(section.name);
                    const isSelected  = currentSection === section.name;

                    return (
                        <button
                            key={section.name}
                            onClick={() => onSelectSection(section.name)}
                            className={[
                                'w-full px-4 py-3 flex items-center gap-3 text-left transition-colors duration-150 cursor-pointer',
                                isSelected
                                    ? 'bg-neutral-50 border-l-2 border-neutral-900'
                                    : 'hover:bg-stone-50 border-l-2 border-transparent',
                            ].join(' ')}
                        >
                            {/* Order number */}
                            <span className="w-5 h-5 rounded-md bg-stone-100 flex items-center justify-center text-xs font-semibold text-neutral-500 flex-shrink-0">
                                {idx + 1}
                            </span>

                            <div className="flex-1 min-w-0">
                                <p className={`text-xs font-semibold truncate ${isSelected ? 'text-neutral-900' : 'text-neutral-700'}`}>
                                    {section.name}
                                </p>
                                {section.description && (
                                    <p className="text-xs text-neutral-400 truncate mt-0.5">
                                        {section.description}
                                    </p>
                                )}
                            </div>

                            {/* Status dot/badge */}
                            {isGenerated ? (
                                <span className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                                        <path d="M1.5 4l1.5 1.5L6.5 2" stroke="#16a34a" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </span>
                            ) : (
                                <span className="w-4 h-4 rounded-full bg-stone-100 border border-stone-200 flex-shrink-0" />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default SectionNavigation;







// import React from 'react';
// import { SRS_SECTIONS } from '../../../../constants/srsSections';

// const SectionNavigation = ({ sections, currentSection, onSelectSection }) => {
//     const generatedNames = sections.map(s => s.section_name);

//     return (
//         <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
//             <div className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600">
//                 <h3 className="font-medium text-white">SRS Sections</h3>
//                 <p className="text-xs text-blue-100 mt-1">
//                     {sections.length} of {SRS_SECTIONS.length} generated
//                 </p>
//             </div>
//             <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
//                 {SRS_SECTIONS.map((section) => {
//                     const isGenerated = generatedNames.includes(section.name);
//                     const isSelected = currentSection === section.name;

//                     return (
//                         <button
//                             key={section.name}
//                             onClick={() => onSelectSection(section.name)}
//                             className={`w-full px-4 py-3 flex items-center space-x-3 hover:bg-gray-50 transition-colors ${
//                                 isSelected ? 'bg-blue-50' : ''
//                             }`}
//                         >
//                             <span className="text-2xl">{section.icon}</span>
//                             <div className="flex-1 text-left">
//                                 <p className={`text-sm font-medium ${
//                                     isSelected ? 'text-blue-700' : 'text-gray-700'
//                                 }`}>
//                                     {section.name}
//                                 </p>
//                                 <p className="text-xs text-gray-500 mt-0.5">
//                                     {section.description}
//                                 </p>
//                             </div>
//                             {isGenerated ? (
//                                 <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">
//                                     ✓ Generated
//                                 </span>
//                             ) : (
//                                 <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
//                                     Pending
//                                 </span>
//                             )}
//                         </button>
//                     );
//                 })}
//             </div>
//         </div>
//     );
// };

// export default SectionNavigation;