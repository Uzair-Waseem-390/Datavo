import React from 'react';

const SRSProgressBar = ({ progress }) => {
    const percentage = progress.totalSections > 0
        ? Math.round((progress.generatedSections.length / progress.totalSections) * 100)
        : 0;

    return (
        <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
            {/* Header row */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-neutral-800 tracking-tight">
                        Generation Progress
                    </span>
                    {progress.isComplete && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full text-xs font-medium">
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                <circle cx="5" cy="5" r="4.5" stroke="#16a34a" strokeWidth="1"/>
                                <path d="M3 5l1.5 1.5L7 3.5" stroke="#16a34a" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            Complete
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-neutral-900 tabular-nums">
                        {progress.generatedSections.length}
                    </span>
                    <span className="text-xs text-neutral-400">/</span>
                    <span className="text-xs text-neutral-500 tabular-nums">
                        {progress.totalSections}
                    </span>
                    <span className="text-xs text-neutral-400 ml-1">sections</span>
                </div>
            </div>

            {/* Progress track */}
            <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden mb-4">
                <div
                    className={`h-full rounded-full transition-all duration-700 ${
                        progress.isComplete ? 'bg-emerald-500' : 'bg-neutral-900'
                    }`}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {/* Tag rows */}
            <div className="space-y-3">
                {progress.generatedSections.length > 0 && (
                    <div>
                        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">
                            Generated
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {progress.generatedSections.map(section => (
                                <span
                                    key={section}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs rounded-md font-medium"
                                >
                                    <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                                        <path d="M1.5 4.5l2 2L7.5 2" stroke="#16a34a" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                    {section}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {progress.remainingSections.length > 0 && (
                    <div>
                        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">
                            Remaining
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {progress.remainingSections.map(section => (
                                <span
                                    key={section}
                                    className="px-2 py-0.5 bg-stone-50 border border-stone-200 text-neutral-500 text-xs rounded-md"
                                >
                                    {section}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SRSProgressBar;






// // src/pages/project/srs/components/SRSProgressBar.jsx
// import React from 'react';

// const SRSProgressBar = ({ progress }) => {
//     const percentage = progress.totalSections > 0 
//         ? (progress.generatedSections.length / progress.totalSections) * 100 
//         : 0;

//     return (
//         <div className="bg-white rounded-lg border border-gray-200 p-4">
//             <div className="flex items-center justify-between mb-2">
//                 <h3 className="text-sm font-medium text-gray-700">SRS Generation Progress</h3>
//                 <span className="text-sm text-gray-600">
//                     {progress.generatedSections.length} / {progress.totalSections} sections
//                 </span>
//             </div>

//             {/* Progress Bar */}
//             <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
//                 <div 
//                     className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
//                     style={{ width: `${percentage}%` }}
//                 />
//             </div>

//             {/* Generated Sections List */}
//             {progress.generatedSections.length > 0 && (
//                 <div className="mt-3">
//                     <p className="text-xs font-medium text-gray-500 mb-2">Generated Sections:</p>
//                     <div className="flex flex-wrap gap-2">
//                         {progress.generatedSections.map(section => (
//                             <span 
//                                 key={section}
//                                 className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
//                             >
//                                 {section}
//                             </span>
//                         ))}
//                     </div>
//                 </div>
//             )}

//             {/* Remaining Sections */}
//             {progress.remainingSections.length > 0 && (
//                 <div className="mt-3">
//                     <p className="text-xs font-medium text-gray-500 mb-2">Remaining:</p>
//                     <div className="flex flex-wrap gap-2">
//                         {progress.remainingSections.map(section => (
//                             <span 
//                                 key={section}
//                                 className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
//                             >
//                                 {section}
//                             </span>
//                         ))}
//                     </div>
//                 </div>
//             )}

//             {/* Completion Status */}
//             {progress.isComplete && (
//                 <div className="mt-4 p-2 bg-green-50 border border-green-200 rounded-lg">
//                     <p className="text-sm text-green-700 text-center">
//                         ✅ All sections generated! Ready for review.
//                     </p>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default SRSProgressBar;