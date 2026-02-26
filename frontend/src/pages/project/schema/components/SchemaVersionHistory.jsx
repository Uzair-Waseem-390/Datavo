import React, { useState } from 'react';

const SchemaVersionHistory = ({ versions, currentVersion, onRollback, onView }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!versions || versions.length === 0) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-sm text-gray-500 text-center">No version history yet</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full px-4 py-3 bg-gray-50 flex items-center justify-between hover:bg-gray-100 transition-colors"
            >
                <div className="flex items-center space-x-2">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium text-gray-700">Schema Versions</span>
                    <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                        {versions.length} version{versions.length > 1 ? 's' : ''}
                    </span>
                </div>
                <svg className={`w-5 h-5 text-gray-500 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isExpanded && (
                <div className="p-4 space-y-3 max-h-[300px] overflow-y-auto">
                    {versions.map((version) => (
                        <div 
                            key={version.version_id}
                            className={`p-3 rounded-lg border ${
                                version.is_active 
                                    ? 'border-purple-500 bg-purple-50' 
                                    : 'border-gray-200 hover:bg-gray-50'
                            } transition-colors`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-2">
                                    <span className="font-medium text-gray-900">
                                        Version {version.version_number}
                                    </span>
                                    {version.is_active && (
                                        <span className="text-xs bg-purple-600 text-white px-2 py-0.5 rounded-full">
                                            Active
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs text-gray-500">
                                    {new Date(version.created_at).toLocaleDateString()}
                                </span>
                            </div>

                            <div className="text-sm text-gray-600 mb-2">
                                {version.table_count} table{version.table_count !== 1 ? 's' : ''}
                            </div>

                            {version.change_summary && (
                                <p className="text-xs text-gray-500 mb-2 line-clamp-2">
                                    {version.change_summary}
                                </p>
                            )}

                            <div className="flex items-center justify-between text-xs mt-2 pt-2 border-t border-gray-100">
                                <span className="text-gray-500">
                                    Provider: {version.llm_provider_used}
                                </span>
                                <div className="flex space-x-3">
                                    <button
                                        onClick={() => onView?.(version.version_id)}
                                        className="text-purple-600 hover:text-purple-700 font-medium"
                                    >
                                        View
                                    </button>
                                    {!version.is_active && (
                                        <button
                                            onClick={() => onRollback?.(version.version_id)}
                                            className="text-orange-600 hover:text-orange-700 font-medium"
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

export default SchemaVersionHistory;