import React, { useState } from 'react';
import Button from '../../../../components/common/Button';

const ExportHistory = ({ history, onDownload, onDelete, onClear }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!history || history.length === 0) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
                <p className="text-sm text-gray-500">No export history yet</p>
            </div>
        );
    }

    const formatFileSize = (bytes) => {
        if (!bytes) return 'Unknown';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString();
    };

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
                    <span className="font-medium text-gray-700">Export History</span>
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        {history.length} export{history.length !== 1 ? 's' : ''}
                    </span>
                </div>
                <svg className={`w-5 h-5 text-gray-500 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isExpanded && (
                <div className="p-4">
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                        {history.map((item) => (
                            <div
                                key={item.export_id}
                                className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                        <span className="text-sm font-medium text-gray-900">
                                            {item.dialect}
                                        </span>
                                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                                            {item.table_count} tables
                                        </span>
                                    </div>
                                    <span className="text-xs text-gray-500">
                                        {formatFileSize(item.file_size)}
                                    </span>
                                </div>

                                <p className="text-xs text-gray-500 mb-2">
                                    {formatDate(item.exported_at)}
                                </p>

                                <div className="flex justify-end space-x-2">
                                    {item.download_url && (
                                        <button
                                            onClick={() => onDownload?.(item.download_url, `${item.dialect}_${item.export_id}.sql`)}
                                            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                                        >
                                            Download
                                        </button>
                                    )}
                                    <button
                                        onClick={() => onDelete?.(item.export_id)}
                                        className="text-xs text-red-600 hover:text-red-700 font-medium"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {history.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-gray-200">
                            <Button
                                variant="danger"
                                size="sm"
                                onClick={onClear}
                                className="w-full"
                            >
                                Clear All History
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ExportHistory;