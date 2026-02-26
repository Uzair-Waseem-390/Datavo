import React, { useState } from 'react';
import Button from '../../../../components/common/Button';

const ExportOptions = ({ dialect, onExport, onPreview, isLoading }) => {
    const [options, setOptions] = useState({
        include_drop_statements: false,
        include_create_statements: true,
        include_indexes: true,
        include_foreign_keys: true
    });

    const handleOptionChange = (option) => {
        setOptions(prev => ({
            ...prev,
            [option]: !prev[option]
        }));
    };

    const handleExport = () => {
        onExport({
            dialect,
            ...options
        });
    };

    const handlePreview = () => {
        onPreview({
            dialect,
            ...options
        });
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                <h3 className="text-sm font-medium text-gray-700">Export Options</h3>
            </div>
            <div className="p-4 space-y-4">
                {/* Options */}
                <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                        <input
                            type="checkbox"
                            checked={options.include_create_statements}
                            onChange={() => handleOptionChange('include_create_statements')}
                            className="w-4 h-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                        />
                        <span className="text-sm text-gray-700">Include CREATE TABLE statements</span>
                    </label>

                    <label className="flex items-center space-x-3">
                        <input
                            type="checkbox"
                            checked={options.include_drop_statements}
                            onChange={() => handleOptionChange('include_drop_statements')}
                            className="w-4 h-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                        />
                        <span className="text-sm text-gray-700">Include DROP TABLE IF EXISTS statements</span>
                    </label>

                    <label className="flex items-center space-x-3">
                        <input
                            type="checkbox"
                            checked={options.include_indexes}
                            onChange={() => handleOptionChange('include_indexes')}
                            className="w-4 h-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                        />
                        <span className="text-sm text-gray-700">Include indexes</span>
                    </label>

                    <label className="flex items-center space-x-3">
                        <input
                            type="checkbox"
                            checked={options.include_foreign_keys}
                            onChange={() => handleOptionChange('include_foreign_keys')}
                            className="w-4 h-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                        />
                        <span className="text-sm text-gray-700">Include foreign key constraints</span>
                    </label>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3 pt-4 border-t border-gray-200">
                    <Button
                        variant="secondary"
                        onClick={handlePreview}
                        disabled={!dialect || isLoading}
                        className="flex-1"
                    >
                        Preview SQL
                    </Button>
                    <Button
                        variant="primary"
                        onClick={handleExport}
                        disabled={!dialect || isLoading}
                        className="flex-1"
                    >
                        Export & Download
                    </Button>
                </div>

                {!dialect && (
                    <p className="text-xs text-amber-600 text-center">
                        Please select a database dialect first
                    </p>
                )}
            </div>
        </div>
    );
};

export default ExportOptions;