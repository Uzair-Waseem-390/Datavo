import React, { useState } from 'react';
import Button from '../../../../components/common/Button';
import Alert from '../../../../components/common/Alert';
import AddTableModal from './AddTableModal';

const TableListManager = ({ 
    tables, 
    onGenerate, 
    onAdd, 
    onRemove, 
    onRename, 
    onApprove,
    isGenerating,
    canApprove 
}) => {
    const [editingTable, setEditingTable] = useState(null);
    const [newName, setNewName] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);

    const handleStartRename = (table) => {
        setEditingTable(table.name);
        setNewName(table.name);
    };

    const handleRename = async () => {
        if (newName && newName !== editingTable) {
            await onRename(editingTable, newName);
        }
        setEditingTable(null);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleRename();
        } else if (e.key === 'Escape') {
            setEditingTable(null);
        }
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-white">Table Planning</h3>
                        <p className="text-sm text-blue-100 mt-1">
                            Define the tables for your database schema
                        </p>
                    </div>
                    <div className="flex space-x-3">
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setShowAddModal(true)}
                            className="bg-white text-blue-600 hover:bg-blue-50"
                        >
                            + Add Table
                        </Button>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={onGenerate}
                            isLoading={isGenerating}
                            className="bg-white text-blue-600 hover:bg-blue-50"
                        >
                            {isGenerating ? 'Generating...' : 'Generate with AI'}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Table List */}
            <div className="p-6">
                {tables.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                            </svg>
                        </div>
                        <h4 className="text-lg font-medium text-gray-900 mb-2">No Tables Yet</h4>
                        <p className="text-gray-500 mb-6 max-w-md mx-auto">
                            Click "Generate with AI" to create a table list based on your requirements, or add tables manually.
                        </p>
                        <div className="flex justify-center space-x-4">
                            <Button variant="primary" onClick={onGenerate} isLoading={isGenerating}>
                                Generate with AI
                            </Button>
                            <Button variant="secondary" onClick={() => setShowAddModal(true)}>
                                Add Manually
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {tables.map((table, index) => (
                            <div
                                key={table.name}
                                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors"
                            >
                                <div className="flex items-center space-x-4 flex-1">
                                    <span className="text-sm font-medium text-gray-500 w-8">
                                        #{index + 1}
                                    </span>
                                    
                                    {editingTable === table.name ? (
                                        <input
                                            type="text"
                                            value={newName}
                                            onChange={(e) => setNewName(e.target.value)}
                                            onKeyDown={handleKeyPress}
                                            onBlur={handleRename}
                                            className="px-2 py-1 border border-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-200"
                                            autoFocus
                                        />
                                    ) : (
                                        <div className="flex-1">
                                            <h4 className="font-medium text-gray-900">{table.name}</h4>
                                            {table.description && (
                                                <p className="text-sm text-gray-500 mt-1">{table.description}</p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center space-x-2">
                                    {/* Rename Button */}
                                    <button
                                        onClick={() => handleStartRename(table)}
                                        className="p-2 hover:bg-white rounded-lg transition-colors group"
                                        title="Rename table"
                                    >
                                        <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                        </svg>
                                    </button>

                                    {/* Remove Button */}
                                    <button
                                        onClick={() => onRemove(table.name)}
                                        className="p-2 hover:bg-white rounded-lg transition-colors group"
                                        title="Remove table"
                                    >
                                        <svg className="w-5 h-5 text-gray-400 group-hover:text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ))}

                        {/* Approve Button */}
                        {canApprove && (
                            <div className="mt-6 pt-4 border-t border-gray-200">
                                <Button
                                    variant="primary"
                                    onClick={onApprove}
                                    disabled={isGenerating || tables.length === 0}
                                    className="w-full"
                                >
                                    {isGenerating ? 'Approving...' : 'Approve Table Plan & Continue to Schema Generation'}
                                </Button>
                                <p className="text-xs text-gray-500 text-center mt-2">
                                    {tables.length} table{tables.length !== 1 ? 's' : ''} ready for schema generation
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Add Table Modal */}
            <AddTableModal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                onAdd={onAdd}
                existingTables={tables.map(t => t.name)}
            />
        </div>
    );
};

export default TableListManager;