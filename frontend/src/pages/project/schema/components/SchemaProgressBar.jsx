import React from 'react';

const SchemaProgressBar = ({ progress }) => {
    const percentage = progress.total_tables > 0
        ? (progress.generated_tables.length / progress.total_tables) * 100
        : 0;

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-700">Schema Generation Progress</h3>
                <span className="text-sm text-gray-600">
                    {progress.generated_tables.length} / {progress.total_tables} tables
                </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-4">
                <div 
                    className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {/* Generated Tables */}
            {progress.generated_tables.length > 0 && (
                <div className="mb-3">
                    <p className="text-xs font-medium text-gray-500 mb-2">Generated Tables:</p>
                    <div className="flex flex-wrap gap-2">
                        {progress.generated_tables.map(table => (
                            <span 
                                key={table}
                                className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                            >
                                {table}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Pending Tables */}
            {progress.pending_tables.length > 0 && (
                <div>
                    <p className="text-xs font-medium text-gray-500 mb-2">Pending:</p>
                    <div className="flex flex-wrap gap-2">
                        {progress.pending_tables.map(table => (
                            <span 
                                key={table}
                                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                            >
                                {table}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Completion Status */}
            {progress.is_complete && (
                <div className="mt-4 p-2 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-700 text-center">
                        ✅ All tables generated! Ready for review.
                    </p>
                </div>
            )}
        </div>
    );
};

export default SchemaProgressBar;