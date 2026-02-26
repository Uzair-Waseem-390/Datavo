import React, { useState } from 'react';
import { SRS_SECTIONS, SECTION_COLORS } from '../../../../constants/srsSections';

const SRSSectionCard = ({ 
    section, 
    onEdit, 
    onRegenerate, 
    isGenerating,
    isSelected,
    onClick
}) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    const sectionInfo = SRS_SECTIONS.find(s => s.name === section.section_name) || {};
    const colorClass = SECTION_COLORS[section.section_name] || 'border-gray-200';

    const handleEdit = (e) => {
        e.stopPropagation();
        onEdit?.(section);
    };

    const handleRegenerate = (e) => {
        e.stopPropagation();
        onRegenerate?.(section.section_name);
    };

    const toggleExpand = (e) => {
        e.stopPropagation();
        setIsExpanded(!isExpanded);
    };

    // Format content for display
    const formatContent = (content) => {
        if (!content) return null;
        
        // Try to parse if it's JSON
        try {
            const parsed = JSON.parse(content);
            if (typeof parsed === 'object') {
                return JSON.stringify(parsed, null, 2);
            }
        } catch {
            // Not JSON, return as is
        }
        return content;
    };

    const displayContent = formatContent(section.content);

    return (
        <div 
            className={`bg-white rounded-lg border-2 transition-all duration-200 ${
                isSelected ? 'border-blue-500 shadow-lg' : colorClass
            } hover:shadow-md cursor-pointer`}
            onClick={onClick}
        >
            {/* Header */}
            <div className="px-4 py-3 flex items-center justify-between border-b border-gray-100">
                <div className="flex items-center space-x-3 flex-1">
                    <span className="text-2xl">{sectionInfo.icon || '📄'}</span>
                    <div>
                        <h3 className="font-semibold text-gray-900">
                            {section.section_name}
                        </h3>
                        <p className="text-xs text-gray-500">
                            Version {section.revision_count || 1} • Last updated {
                                section.last_updated_at 
                                    ? new Date(section.last_updated_at).toLocaleString()
                                    : 'N/A'
                            }
                        </p>
                    </div>
                </div>
                
                <div className="flex items-center space-x-1">
                    {/* Expand/Collapse Button */}
                    {section.content && (
                        <button
                            onClick={toggleExpand}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
                            title={isExpanded ? "Collapse section" : "Expand section"}
                        >
                            <svg className={`w-5 h-5 text-gray-500 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                    )}
                    
                    {/* Regenerate Button */}
                    {onRegenerate && (
                        <button
                            onClick={handleRegenerate}
                            disabled={isGenerating}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 group"
                            title="Regenerate this section"
                        >
                            <svg className="w-5 h-5 text-gray-500 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </button>
                    )}
                    
                    {/* Edit Button */}
                    {onEdit && (
                        <button
                            onClick={handleEdit}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
                            title="Request revision for this section"
                        >
                            <svg className="w-5 h-5 text-gray-500 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            {/* Preview Content (always visible) */}
            {section.content && !isExpanded && (
                <div className="px-4 py-3 bg-gray-50">
                    <p className="text-sm text-gray-600 line-clamp-3">
                        {displayContent?.substring(0, 200)}
                        {displayContent?.length > 200 && '...'}
                    </p>
                </div>
            )}

            {/* Full Content (expanded) */}
            {isExpanded && section.content && (
                <div className="px-4 py-4 bg-gray-50 border-t border-gray-200">
                    <div className="prose prose-sm max-w-none">
                        {displayContent?.split('\n').map((paragraph, idx) => (
                            <p key={idx} className="text-sm text-gray-700 mb-2 whitespace-pre-wrap">
                                {paragraph}
                            </p>
                        ))}
                    </div>
                </div>
            )}

            {/* Generating overlay */}
            {isGenerating && (
                <div className="border-t border-gray-200 px-4 py-3 bg-blue-50">
                    <div className="flex items-center space-x-3">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                        <span className="text-sm text-blue-700">Generating section content...</span>
                    </div>
                </div>
            )}

            {/* Empty State */}
            {!section.content && !isGenerating && (
                <div className="px-4 py-4 bg-gray-50 text-center">
                    <p className="text-sm text-gray-500 italic">No content generated yet</p>
                    {onRegenerate && (
                        <button
                            onClick={handleRegenerate}
                            className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                            Generate this section
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default SRSSectionCard;