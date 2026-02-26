// src/pages/project/srs/components/SRSProgressBar.jsx
import React from 'react';

const SRSProgressBar = ({ progress }) => {
    const percentage = progress.totalSections > 0 
        ? (progress.generatedSections.length / progress.totalSections) * 100 
        : 0;

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-700">SRS Generation Progress</h3>
                <span className="text-sm text-gray-600">
                    {progress.generatedSections.length} / {progress.totalSections} sections
                </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
                <div 
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {/* Generated Sections List */}
            {progress.generatedSections.length > 0 && (
                <div className="mt-3">
                    <p className="text-xs font-medium text-gray-500 mb-2">Generated Sections:</p>
                    <div className="flex flex-wrap gap-2">
                        {progress.generatedSections.map(section => (
                            <span 
                                key={section}
                                className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                            >
                                {section}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Remaining Sections */}
            {progress.remainingSections.length > 0 && (
                <div className="mt-3">
                    <p className="text-xs font-medium text-gray-500 mb-2">Remaining:</p>
                    <div className="flex flex-wrap gap-2">
                        {progress.remainingSections.map(section => (
                            <span 
                                key={section}
                                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                            >
                                {section}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Completion Status */}
            {progress.isComplete && (
                <div className="mt-4 p-2 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-700 text-center">
                        ✅ All sections generated! Ready for review.
                    </p>
                </div>
            )}
        </div>
    );
};

export default SRSProgressBar;