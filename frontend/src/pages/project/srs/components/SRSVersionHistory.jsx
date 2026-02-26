import React, { useState } from 'react';
import { Clock, ChevronDown } from 'lucide-react';

const SRSVersionHistory = ({ versions, currentVersion, onRollback, onViewVersion }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!versions || versions.length === 0) {
        return (
            <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-1">
                    <Clock size={13} strokeWidth={2} className="text-neutral-400" />
                    <span className="text-xs font-semibold text-neutral-600">Version History</span>
                </div>
                <p className="text-xs text-neutral-400 pl-5">No versions yet</p>
            </div>
        );
    }

    return (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm">
            {/* Toggle header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-stone-50 transition-colors duration-150 cursor-pointer"
            >
                <div className="flex items-center gap-2">
                    <Clock size={13} strokeWidth={2} className="text-neutral-400" />
                    <span className="text-xs font-semibold text-neutral-700">Version History</span>
                    <span className="inline-flex items-center justify-center h-4 min-w-4 px-1 rounded-full bg-neutral-900 text-white text-xs font-bold">
                        {versions.length}
                    </span>
                </div>
                <ChevronDown
                    size={13} strokeWidth={2}
                    className={`text-neutral-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                />
            </button>

            {isExpanded && (
                <div className="border-t border-stone-100 divide-y divide-stone-100 max-h-72 overflow-y-auto">
                    {versions.map((version) => (
                        <div
                            key={version.version_id}
                            className={[
                                'px-4 py-3 transition-colors duration-150',
                                version.is_active ? 'bg-neutral-50' : 'hover:bg-stone-50',
                            ].join(' ')}
                        >
                            {/* Row top */}
                            <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-neutral-800">
                                        v{version.version_number}
                                    </span>
                                    {version.is_active && (
                                        <span className="px-1.5 py-0.5 bg-neutral-900 text-white text-xs font-medium rounded-md">
                                            Active
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs text-neutral-400">
                                    {version.created_at
                                        ? new Date(version.created_at).toLocaleDateString('en-US', {
                                            month: 'short', day: 'numeric'
                                          })
                                        : 'N/A'}
                                </span>
                            </div>

                            {/* Summary */}
                            {version.change_summary && (
                                <p className="text-xs text-neutral-500 leading-relaxed mb-2 line-clamp-2">
                                    {version.change_summary}
                                </p>
                            )}

                            {/* Footer row */}
                            <div className="flex items-center justify-between pt-1 border-t border-stone-100">
                                <span className="text-xs text-neutral-400">
                                    {version.llm_provider_used || 'gemini'}
                                </span>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => onViewVersion?.(version.version_id)}
                                        className="text-xs font-medium text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer"
                                    >
                                        View
                                    </button>
                                    {!version.is_active && (
                                        <button
                                            onClick={() => onRollback?.(version.version_id)}
                                            className="text-xs font-medium text-amber-600 hover:text-amber-800 transition-colors cursor-pointer"
                                        >
                                            Rollback
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SRSVersionHistory;











// import React, { useState } from 'react';

// const SRSVersionHistory = ({ versions, currentVersion, onRollback, onViewVersion }) => {
//     const [isExpanded, setIsExpanded] = useState(false);

//     if (!versions || versions.length === 0) {
//         return (
//             <div className="bg-white rounded-lg border border-gray-200 p-4">
//                 <p className="text-sm text-gray-500 text-center">No version history yet</p>
//             </div>
//         );
//     }

//     return (
//         <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
//             <button
//                 onClick={() => setIsExpanded(!isExpanded)}
//                 className="w-full px-4 py-3 bg-gray-50 flex items-center justify-between hover:bg-gray-100 transition-colors"
//             >
//                 <div className="flex items-center space-x-2">
//                     <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
//                     </svg>
//                     <span className="font-medium text-gray-700">Version History</span>
//                     <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
//                         {versions.length} version{versions.length > 1 ? 's' : ''}
//                     </span>
//                 </div>
//                 <svg className={`w-5 h-5 text-gray-500 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//                 </svg>
//             </button>

//             {isExpanded && (
//                 <div className="p-4 space-y-3 max-h-[300px] overflow-y-auto">
//                     {versions.map((version) => (
//                         <div 
//                             key={version.version_id}
//                             className={`p-3 rounded-lg border ${
//                                 version.is_active 
//                                     ? 'border-blue-500 bg-blue-50' 
//                                     : 'border-gray-200 hover:bg-gray-50'
//                             } transition-colors`}
//                         >
//                             <div className="flex items-center justify-between mb-2">
//                                 <div className="flex items-center space-x-2">
//                                     <span className="font-medium text-gray-900">
//                                         Version {version.version_number}
//                                     </span>
//                                     {version.is_active && (
//                                         <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">
//                                             Active
//                                         </span>
//                                     )}
//                                 </div>
//                                 <span className="text-xs text-gray-500">
//                                     {version.created_at ? new Date(version.created_at).toLocaleDateString() : 'N/A'}
//                                 </span>
//                             </div>

//                             {version.change_summary && (
//                                 <p className="text-sm text-gray-600 mb-2 line-clamp-2">
//                                     {version.change_summary}
//                                 </p>
//                             )}

//                             <div className="flex items-center justify-between text-xs mt-2 pt-2 border-t border-gray-100">
//                                 <span className="text-gray-500">
//                                     Provider: {version.llm_provider_used || 'gemini'}
//                                 </span>
//                                 <div className="flex space-x-3">
//                                     <button
//                                         onClick={() => onViewVersion?.(version.version_id)}
//                                         className="text-blue-600 hover:text-blue-700 font-medium"
//                                     >
//                                         View
//                                     </button>
//                                     {!version.is_active && (
//                                         <button
//                                             onClick={() => onRollback?.(version.version_id)}
//                                             className="text-orange-600 hover:text-orange-700 font-medium"
//                                         >
//                                             Rollback
//                                         </button>
//                                     )}
//                                 </div>
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             )}
//         </div>
//     );
// };

// export default SRSVersionHistory;