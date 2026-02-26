import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

const StructuredStateView = ({ state }) => {
    const [expandedSections, setExpandedSections] = useState({
        actors: true,
        entities: true,
        features: true,
        business_rules: false,
        constraints: false,
        non_functional: false,
    });

    if (!state) return null;

    const toggleSection = (section) =>
        setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));

    const renderSection = (title, key, items) => {
        const isArray = Array.isArray(items);
        const isEmpty = isArray ? items.length === 0 : !items;
        const count   = isArray ? items.length : null;

        return (
            <div key={key} className="border border-stone-200 rounded-lg overflow-hidden">
                <button
                    onClick={() => toggleSection(key)}
                    className="w-full px-3 py-2.5 bg-stone-50 flex items-center justify-between hover:bg-stone-100 transition-colors duration-150 cursor-pointer"
                >
                    <span className="text-xs font-semibold text-neutral-700">{title}</span>
                    <div className="flex items-center gap-2">
                        {!isEmpty && count !== null && (
                            <span className="inline-flex items-center justify-center h-4 min-w-4 px-1 rounded-full bg-neutral-900 text-white text-xs font-bold">
                                {count}
                            </span>
                        )}
                        {expandedSections[key]
                            ? <ChevronDown  size={13} strokeWidth={2} className="text-neutral-400" />
                            : <ChevronRight size={13} strokeWidth={2} className="text-neutral-400" />
                        }
                    </div>
                </button>

                {expandedSections[key] && (
                    <div className="px-3 py-2.5 bg-white">
                        {isEmpty ? (
                            <p className="text-xs text-neutral-400 italic">Not filled yet</p>
                        ) : isArray ? (
                            <ul className="space-y-1.5">
                                {items.map((item, i) => (
                                    <li key={i} className="text-xs text-neutral-700 flex items-start gap-2">
                                        <span className="w-1 h-1 rounded-full bg-neutral-400 flex-shrink-0 mt-1.5" />
                                        {typeof item === 'object' ? JSON.stringify(item) : item}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-xs text-neutral-700">{items}</p>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm">
            {/* Header */}
            <div className="px-4 py-3 bg-neutral-950 flex items-center justify-between">
                <div>
                    <p className="text-xs font-semibold text-white tracking-tight">
                        Structured Requirements
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                        Source of truth for generation
                    </p>
                </div>
                <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center">
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                        <rect x="1" y="1" width="6" height="6" rx="1.2" fill="white"/>
                        <rect x="9" y="1" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                        <rect x="1" y="9" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                        <rect x="9" y="9" width="6" height="6" rx="1.2" fill="white"/>
                    </svg>
                </div>
            </div>

            <div className="p-3 space-y-2">
                {/* Project name pill */}
                {state.project_name && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg mb-1">
                        <span className="text-xs text-neutral-500">Project</span>
                        <span className="text-xs font-semibold text-neutral-900 truncate">
                            {state.project_name}
                        </span>
                    </div>
                )}

                {renderSection('Actors',          'actors',          state.actors)}
                {renderSection('Entities',        'entities',        state.entities)}
                {renderSection('Features',        'features',        state.features)}
                {renderSection('Business Rules',  'business_rules',  state.business_rules)}
                {renderSection('Constraints',     'constraints',     state.constraints)}
                {renderSection('Non-Functional',  'non_functional',  state.non_functional_requirements)}

                {/* Assumptions */}
                {state.assumptions?.length > 0 && (
                    <div className="pt-2 mt-1 border-t border-stone-100">
                        <p className="text-xs font-semibold text-neutral-500 mb-2">Assumptions</p>
                        <ul className="space-y-1.5">
                            {state.assumptions.map((a, i) => (
                                <li key={i} className="text-xs text-neutral-600 flex items-start gap-2">
                                    <span className="text-amber-500 flex-shrink-0 mt-0.5">⚠</span>
                                    {a}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StructuredStateView;








// import React, { useState } from 'react';
// import { ChevronDown, ChevronRight, CheckCircle, XCircle } from 'lucide-react';

// const StructuredStateView = ({ state }) => {
//     const [expandedSections, setExpandedSections] = useState({
//         actors: true,
//         entities: true,
//         features: true,
//         business_rules: false,
//         constraints: false,
//         non_functional: false
//     });

//     if (!state) return null;

//     const toggleSection = (section) => {
//         setExpandedSections(prev => ({
//             ...prev,
//             [section]: !prev[section]
//         }));
//     };

//     const renderSection = (title, key, items) => {
//         const isArray = Array.isArray(items);
//         const isEmpty = isArray ? items.length === 0 : !items;
        
//         return (
//             <div className="border border-gray-100 rounded-lg overflow-hidden">
//                 <button
//                     onClick={() => toggleSection(key)}
//                     className="w-full px-4 py-3 bg-gray-50 flex items-center justify-between hover:bg-gray-100 transition-colors"
//                 >
//                     <span className="font-medium text-gray-700">{title}</span>
//                     <div className="flex items-center space-x-2">
//                         {!isEmpty && (
//                             <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
//                                 {isArray ? items.length : 'filled'}
//                             </span>
//                         )}
//                         {expandedSections[key] ? (
//                             <ChevronDown className="w-4 h-4 text-gray-500" />
//                         ) : (
//                             <ChevronRight className="w-4 h-4 text-gray-500" />
//                         )}
//                     </div>
//                 </button>
                
//                 {expandedSections[key] && (
//                     <div className="p-4 bg-white">
//                         {isEmpty ? (
//                             <p className="text-sm text-gray-400 italic">No items yet</p>
//                         ) : isArray ? (
//                             <ul className="space-y-2">
//                                 {items.map((item, index) => (
//                                     <li key={index} className="text-sm text-gray-700 flex items-start">
//                                         <span className="text-blue-500 mr-2">•</span>
//                                         {typeof item === 'object' ? JSON.stringify(item) : item}
//                                     </li>
//                                 ))}
//                             </ul>
//                         ) : (
//                             <p className="text-sm text-gray-700">{items}</p>
//                         )}
//                     </div>
//                 )}
//             </div>
//         );
//     };

//     return (
//         <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
//             <div className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600">
//                 <h3 className="text-sm font-semibold text-white">Structured Requirements</h3>
//                 <p className="text-xs text-blue-100 mt-1">Source of truth for generation</p>
//             </div>
            
//             <div className="p-4 space-y-3">
//                 {/* Project Name */}
//                 {state.project_name && (
//                     <div className="mb-3 pb-3 border-b border-gray-100">
//                         <span className="text-xs font-medium text-gray-500 block mb-1">Project</span>
//                         <span className="text-sm text-gray-900">{state.project_name}</span>
//                     </div>
//                 )}

//                 {/* Sections */}
//                 {renderSection('Actors', 'actors', state.actors)}
//                 {renderSection('Entities', 'entities', state.entities)}
//                 {renderSection('Features', 'features', state.features)}
//                 {renderSection('Business Rules', 'business_rules', state.business_rules)}
//                 {renderSection('Constraints', 'constraints', state.constraints)}
//                 {renderSection('Non-Functional', 'non_functional', state.non_functional_requirements)}
                
//                 {/* Assumptions & Open Questions */}
//                 {state.assumptions?.length > 0 && (
//                     <div className="mt-3 pt-3 border-t border-gray-100">
//                         <span className="text-xs font-medium text-gray-500 block mb-2">Assumptions</span>
//                         <ul className="space-y-1">
//                             {state.assumptions.map((assumption, index) => (
//                                 <li key={index} className="text-xs text-gray-600 flex items-start">
//                                     <span className="text-yellow-500 mr-2">⚠</span>
//                                     {assumption}
//                                 </li>
//                             ))}
//                         </ul>
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default StructuredStateView;