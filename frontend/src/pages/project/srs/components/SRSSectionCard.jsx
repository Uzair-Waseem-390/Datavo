import React, { useState } from 'react';
import { RotateCcw, Pencil, ChevronDown, RefreshCw } from 'lucide-react';
import { SRS_SECTIONS } from '../../../../constants/srsSections';

const SRSSectionCard = ({
    section,
    onEdit,
    onRegenerate,
    isGenerating,
    isSelected,
    onClick,
}) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const sectionInfo = SRS_SECTIONS.find(s => s.name === section.section_name) || {};

    const handleEdit = (e) => { e.stopPropagation(); onEdit?.(section); };
    const handleRegenerate = (e) => { e.stopPropagation(); onRegenerate?.(section.section_name); };
    const toggleExpand = (e) => { e.stopPropagation(); setIsExpanded(!isExpanded); };

    const formatContent = (content) => {
        if (!content) return null;
        try {
            const parsed = JSON.parse(content);
            if (typeof parsed === 'object') return JSON.stringify(parsed, null, 2);
        } catch {}
        return content;
    };

    const displayContent = formatContent(section.content);

    return (
        <div
            onClick={onClick}
            className={[
                'bg-white border rounded-xl overflow-hidden transition-all duration-200 cursor-pointer',
                'shadow-sm hover:shadow-md',
                isSelected
                    ? 'border-neutral-900 ring-1 ring-neutral-900/10'
                    : 'border-stone-200 hover:border-stone-300',
            ].join(' ')}
        >
            {/* ── Card Header ── */}
            <div className="px-5 py-4 flex items-center gap-4">
                {/* Section icon / number */}
                <div className="w-9 h-9 rounded-lg bg-stone-100 flex items-center justify-center flex-shrink-0 text-lg">
                    {sectionInfo.icon || '📄'}
                </div>

                <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-neutral-900 truncate">
                        {section.section_name}
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                        Rev {section.revision_count || 1}
                        {section.last_updated_at && (
                            <>
                                {' · '}
                                {new Date(section.last_updated_at).toLocaleDateString('en-US', {
                                    month: 'short', day: 'numeric'
                                })}
                            </>
                        )}
                    </p>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 flex-shrink-0">
                    {/* Expand */}
                    {section.content && (
                        <button
                            onClick={toggleExpand}
                            title={isExpanded ? 'Collapse' : 'Expand'}
                            className="w-7 h-7 rounded-md flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-stone-100 transition-all duration-150 cursor-pointer"
                        >
                            <ChevronDown
                                size={14} strokeWidth={2}
                                className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                            />
                        </button>
                    )}

                    {/* Regenerate */}
                    {onRegenerate && (
                        <button
                            onClick={handleRegenerate}
                            disabled={isGenerating}
                            title="Regenerate this section"
                            className="w-7 h-7 rounded-md flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-stone-100 transition-all duration-150 disabled:opacity-40 cursor-pointer"
                        >
                            <RefreshCw size={13} strokeWidth={2} className={isGenerating ? 'animate-spin' : ''} />
                        </button>
                    )}

                    {/* Edit / Revise */}
                    {onEdit && (
                        <button
                            onClick={handleEdit}
                            title="Request revision"
                            className="w-7 h-7 rounded-md flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-stone-100 transition-all duration-150 cursor-pointer"
                        >
                            <Pencil size={13} strokeWidth={2} />
                        </button>
                    )}
                </div>
            </div>

            {/* ── Collapsed preview ── */}
            {section.content && !isExpanded && (
                <div className="px-5 pb-4 border-t border-stone-100 pt-3">
                    <p className="text-xs text-neutral-500 leading-relaxed line-clamp-2">
                        {displayContent?.substring(0, 220)}
                        {(displayContent?.length ?? 0) > 220 && '…'}
                    </p>
                </div>
            )}

            {/* ── Expanded full content ── */}
            {isExpanded && section.content && (
                <div className="border-t border-stone-100 bg-stone-50 px-5 py-4 max-h-96 overflow-y-auto">
                    {displayContent?.split('\n').map((para, i) => (
                        para.trim() ? (
                            <p key={i} className="text-xs text-neutral-700 leading-relaxed mb-2 whitespace-pre-wrap">
                                {para}
                            </p>
                        ) : <br key={i} />
                    ))}
                </div>
            )}

            {/* ── Generating state ── */}
            {isGenerating && (
                <div className="border-t border-stone-100 px-5 py-3 bg-neutral-950 flex items-center gap-2.5">
                    <svg className="animate-spin w-3.5 h-3.5 text-white" viewBox="0 0 14 14" fill="none">
                        <circle cx="7" cy="7" r="5.5" stroke="white" strokeWidth="1.5" strokeOpacity="0.25"/>
                        <path d="M7 1.5A5.5 5.5 0 0112.5 7" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span className="text-xs text-white/70">Generating section content…</span>
                </div>
            )}

            {/* ── Empty state ── */}
            {!section.content && !isGenerating && (
                <div className="border-t border-stone-100 px-5 py-4 bg-stone-50 flex items-center justify-between">
                    <p className="text-xs text-neutral-400 italic">No content generated yet</p>
                    {onRegenerate && (
                        <button
                            onClick={handleRegenerate}
                            className="text-xs font-medium text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer"
                        >
                            Generate section →
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default SRSSectionCard;


// import React, { useState } from 'react';
// import { SRS_SECTIONS, SECTION_COLORS } from '../../../../constants/srsSections';

// const SRSSectionCard = ({ 
//     section, 
//     onEdit, 
//     onRegenerate, 
//     isGenerating,
//     isSelected,
//     onClick
// }) => {
//     const [isExpanded, setIsExpanded] = useState(false);
    
//     const sectionInfo = SRS_SECTIONS.find(s => s.name === section.section_name) || {};
//     const colorClass = SECTION_COLORS[section.section_name] || 'border-gray-200';

//     const handleEdit = (e) => {
//         e.stopPropagation();
//         onEdit?.(section);
//     };

//     const handleRegenerate = (e) => {
//         e.stopPropagation();
//         onRegenerate?.(section.section_name);
//     };

//     const toggleExpand = (e) => {
//         e.stopPropagation();
//         setIsExpanded(!isExpanded);
//     };

//     // Format content for display
//     const formatContent = (content) => {
//         if (!content) return null;
        
//         // Try to parse if it's JSON
//         try {
//             const parsed = JSON.parse(content);
//             if (typeof parsed === 'object') {
//                 return JSON.stringify(parsed, null, 2);
//             }
//         } catch {
//             // Not JSON, return as is
//         }
//         return content;
//     };

//     const displayContent = formatContent(section.content);

//     return (
//         <div 
//             className={`bg-white rounded-lg border-2 transition-all duration-200 ${
//                 isSelected ? 'border-blue-500 shadow-lg' : colorClass
//             } hover:shadow-md cursor-pointer`}
//             onClick={onClick}
//         >
//             {/* Header */}
//             <div className="px-4 py-3 flex items-center justify-between border-b border-gray-100">
//                 <div className="flex items-center space-x-3 flex-1">
//                     <span className="text-2xl">{sectionInfo.icon || '📄'}</span>
//                     <div>
//                         <h3 className="font-semibold text-gray-900">
//                             {section.section_name}
//                         </h3>
//                         <p className="text-xs text-gray-500">
//                             Version {section.revision_count || 1} • Last updated {
//                                 section.last_updated_at 
//                                     ? new Date(section.last_updated_at).toLocaleString()
//                                     : 'N/A'
//                             }
//                         </p>
//                     </div>
//                 </div>
                
//                 <div className="flex items-center space-x-1">
//                     {/* Expand/Collapse Button */}
//                     {section.content && (
//                         <button
//                             onClick={toggleExpand}
//                             className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
//                             title={isExpanded ? "Collapse section" : "Expand section"}
//                         >
//                             <svg className={`w-5 h-5 text-gray-500 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//                             </svg>
//                         </button>
//                     )}
                    
//                     {/* Regenerate Button */}
//                     {onRegenerate && (
//                         <button
//                             onClick={handleRegenerate}
//                             disabled={isGenerating}
//                             className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 group"
//                             title="Regenerate this section"
//                         >
//                             <svg className="w-5 h-5 text-gray-500 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
//                             </svg>
//                         </button>
//                     )}
                    
//                     {/* Edit Button */}
//                     {onEdit && (
//                         <button
//                             onClick={handleEdit}
//                             className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
//                             title="Request revision for this section"
//                         >
//                             <svg className="w-5 h-5 text-gray-500 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
//                             </svg>
//                         </button>
//                     )}
//                 </div>
//             </div>

//             {/* Preview Content (always visible) */}
//             {section.content && !isExpanded && (
//                 <div className="px-4 py-3 bg-gray-50">
//                     <p className="text-sm text-gray-600 line-clamp-3">
//                         {displayContent?.substring(0, 200)}
//                         {displayContent?.length > 200 && '...'}
//                     </p>
//                 </div>
//             )}

//             {/* Full Content (expanded) */}
//             {isExpanded && section.content && (
//                 <div className="px-4 py-4 bg-gray-50 border-t border-gray-200">
//                     <div className="prose prose-sm max-w-none">
//                         {displayContent?.split('\n').map((paragraph, idx) => (
//                             <p key={idx} className="text-sm text-gray-700 mb-2 whitespace-pre-wrap">
//                                 {paragraph}
//                             </p>
//                         ))}
//                     </div>
//                 </div>
//             )}

//             {/* Generating overlay */}
//             {isGenerating && (
//                 <div className="border-t border-gray-200 px-4 py-3 bg-blue-50">
//                     <div className="flex items-center space-x-3">
//                         <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
//                         <span className="text-sm text-blue-700">Generating section content...</span>
//                     </div>
//                 </div>
//             )}

//             {/* Empty State */}
//             {!section.content && !isGenerating && (
//                 <div className="px-4 py-4 bg-gray-50 text-center">
//                     <p className="text-sm text-gray-500 italic">No content generated yet</p>
//                     {onRegenerate && (
//                         <button
//                             onClick={handleRegenerate}
//                             className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
//                         >
//                             Generate this section
//                         </button>
//                     )}
//                 </div>
//             )}
//         </div>
//     );
// };

// export default SRSSectionCard;