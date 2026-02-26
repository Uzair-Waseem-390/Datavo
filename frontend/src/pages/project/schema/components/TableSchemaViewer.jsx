import React, { useState } from 'react';

const TableSchemaViewer = ({ schema, onRevise, isGenerating }) => {
    const [showRevise, setShowRevise] = useState(false);
    const [changeRequest, setChangeRequest] = useState('');

    if (!schema) return null;

    const handleSubmitRevise = async () => {
        if (changeRequest.trim()) {
            await onRevise(schema.table_name, changeRequest);
            setShowRevise(false);
            setChangeRequest('');
        }
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-purple-600 to-indigo-600">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-white">
                            {schema.table_name}
                        </h3>
                        {schema.table_description && (
                            <p className="text-sm text-purple-100 mt-1">
                                {schema.table_description}
                            </p>
                        )}
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className="px-2 py-1 bg-purple-800 text-white text-xs rounded-full">
                            v{schema.version_number}
                        </span>
                        <button
                            onClick={() => setShowRevise(!showRevise)}
                            className="p-2 hover:bg-purple-700 rounded-lg transition-colors"
                            title="Request revision"
                        >
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Revision Input */}
            {showRevise && (
                <div className="p-4 bg-yellow-50 border-b border-yellow-200">
                    <label className="block text-sm font-medium text-yellow-800 mb-2">
                        What would you like to change?
                    </label>
                    <textarea
                        value={changeRequest}
                        onChange={(e) => setChangeRequest(e.target.value)}
                        placeholder="e.g., Add a new column, Change data type, Add foreign key..."
                        rows={2}
                        className="w-full px-3 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
                    />
                    <div className="flex justify-end space-x-2 mt-2">
                        <button
                            onClick={() => setShowRevise(false)}
                            className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmitRevise}
                            disabled={!changeRequest.trim() || isGenerating}
                            className="px-3 py-1 bg-yellow-600 text-white text-sm rounded-lg hover:bg-yellow-700 disabled:opacity-50"
                        >
                            {isGenerating ? 'Submitting...' : 'Submit Revision'}
                        </button>
                    </div>
                </div>
            )}

            {/* Schema Content */}
            <div className="p-6">
                {/* Columns */}
                <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Columns</h4>
                    <div className="bg-gray-50 rounded-lg overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Column</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Type</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Nullable</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Default</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {schema.schema.columns.map((col, idx) => (
                                    <tr key={idx} className="hover:bg-white">
                                        <td className="px-4 py-2 text-sm font-medium text-gray-900">
                                            {col.name}
                                            {col.primary_key && (
                                                <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">
                                                    PK
                                                </span>
                                            )}
                                            {col.foreign_key && (
                                                <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                                                    FK
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2 text-sm text-gray-600">{col.type}</td>
                                        <td className="px-4 py-2 text-sm text-gray-600">
                                            {col.nullable ? 'YES' : 'NO'}
                                        </td>
                                        <td className="px-4 py-2 text-sm text-gray-600">
                                            {col.default || '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Foreign Keys */}
                {schema.schema.foreign_keys && schema.schema.foreign_keys.length > 0 && (
                    <div className="mb-6">
                        <h4 className="text-sm font-semibold text-gray-700 mb-3">Foreign Keys</h4>
                        <div className="bg-gray-50 rounded-lg p-4">
                            {schema.schema.foreign_keys.map((fk, idx) => (
                                <div key={idx} className="text-sm text-gray-600 mb-2 last:mb-0">
                                    <span className="font-medium">{fk.column}</span> → 
                                    <span className="ml-2">{fk.references_table}.{fk.references_column}</span>
                                    {fk.on_delete && (
                                        <span className="ml-2 text-xs text-gray-500">
                                            ON DELETE {fk.on_delete}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Indexes */}
                {schema.schema.indexes && schema.schema.indexes.length > 0 && (
                    <div className="mb-6">
                        <h4 className="text-sm font-semibold text-gray-700 mb-3">Indexes</h4>
                        <div className="bg-gray-50 rounded-lg p-4">
                            {schema.schema.indexes.map((idx, i) => (
                                <div key={i} className="text-sm text-gray-600 mb-2 last:mb-0">
                                    {idx.unique ? 'UNIQUE ' : ''}{idx.name} ({idx.columns.join(', ')})
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Last Updated */}
                <div className="text-xs text-gray-400 text-right">
                    Last updated: {new Date(schema.last_updated_at).toLocaleString()}
                </div>
            </div>

            {/* Generating Overlay */}
            {isGenerating && (
                <div className="border-t border-gray-200 p-4 bg-blue-50">
                    <div className="flex items-center space-x-3">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                        <span className="text-sm text-blue-700">Generating schema...</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TableSchemaViewer;