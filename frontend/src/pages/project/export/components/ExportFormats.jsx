import React from 'react';

const ExportFormats = ({ formats, selectedDialect, onSelect }) => {
    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gradient-to-r from-green-600 to-teal-600">
                <h3 className="text-sm font-medium text-white">Export Formats</h3>
                <p className="text-xs text-green-100 mt-1">
                    Choose your database dialect
                </p>
            </div>
            <div className="p-4 space-y-3">
                {formats.map((format) => (
                    <div
                        key={format.dialect}
                        onClick={() => onSelect(format.dialect)}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            selectedDialect === format.dialect
                                ? 'border-green-500 bg-green-50'
                                : 'border-gray-200 hover:border-green-300 hover:bg-gray-50'
                        }`}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{format.name}</h4>
                            <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                                {format.file_extension}
                            </span>
                        </div>
                        <p className="text-sm text-gray-600">{format.description}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ExportFormats;