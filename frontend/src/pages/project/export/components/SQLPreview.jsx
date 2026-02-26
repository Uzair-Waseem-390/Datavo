import React, { useState } from 'react';
import Button from '../../../../components/common/Button';

const SQLPreview = ({ sql, onDownload, onClose }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(sql);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        const blob = new Blob([sql], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'schema.sql';
        a.click();
        window.URL.revokeObjectURL(url);
        onDownload?.();
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-700">SQL Preview</h3>
                <div className="flex space-x-2">
                    <button
                        onClick={handleCopy}
                        className="px-3 py-1 text-xs bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        {copied ? 'Copied!' : 'Copy'}
                    </button>
                    <button
                        onClick={handleDownload}
                        className="px-3 py-1 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                        Download
                    </button>
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="px-3 py-1 text-xs bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                        >
                            Close
                        </button>
                    )}
                </div>
            </div>

            {/* SQL Content */}
            <div className="p-4 bg-gray-900 text-gray-100 font-mono text-sm overflow-x-auto max-h-96 overflow-y-auto">
                <pre className="whitespace-pre-wrap">
                    {sql || '-- No SQL generated yet --'}
                </pre>
            </div>

            {/* Footer with stats */}
            <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
                Lines: {sql?.split('\n').length || 0} | Size: {(sql?.length / 1024).toFixed(2)} KB
            </div>
        </div>
    );
};

export default SQLPreview;