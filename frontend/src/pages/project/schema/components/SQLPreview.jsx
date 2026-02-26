import React, { useState } from 'react';

const SQLPreview = ({ sql, onCopy, onDownload }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(sql);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        onCopy?.();
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-700">SQL Preview</h3>
                <div className="flex space-x-2">
                    <button
                        onClick={handleCopy}
                        className="px-3 py-1 text-xs bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        {copied ? 'Copied!' : 'Copy'}
                    </button>
                    {onDownload && (
                        <button
                            onClick={onDownload}
                            className="px-3 py-1 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Download SQL
                        </button>
                    )}
                </div>
            </div>
            <div className="p-4 bg-gray-900 text-gray-100 font-mono text-sm overflow-x-auto">
                <pre className="whitespace-pre-wrap">
                    {sql || '-- No SQL generated yet --'}
                </pre>
            </div>
        </div>
    );
};

export default SQLPreview;