import React, { useState } from 'react';
import Button from '../../../../components/common/Button';
import Input from '../../../../components/common/Input';

const AddTableModal = ({ isOpen, onClose, onAdd, existingTables }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validate
        if (!name.trim()) {
            setError('Table name is required');
            return;
        }

        // Check for duplicates
        if (existingTables.includes(name.trim())) {
            setError('A table with this name already exists');
            return;
        }

        // Check name format (snake_case recommended)
        if (!/^[a-z][a-z0-9_]*$/.test(name.trim())) {
            setError('Table name should be in snake_case (lowercase letters, numbers, and underscores only)');
            return;
        }

        setIsSubmitting(true);

        try {
            await onAdd(name.trim(), description.trim() || undefined);
            setName('');
            setDescription('');
            onClose();
        } catch (err) {
            setError(err.message || 'Failed to add table');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
                {/* Backdrop */}
                <div className="fixed inset-0 bg-black opacity-50" onClick={onClose}></div>

                {/* Modal */}
                <div className="relative bg-white rounded-lg w-full max-w-md p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Table</h3>

                    <form onSubmit={handleSubmit}>
                        <Input
                            label="Table Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="users, orders, products"
                            required
                            error={error}
                        />

                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Description <span className="text-gray-400">(optional)</span>
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="What does this table store?"
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200"
                            />
                        </div>

                        <div className="mt-6 flex justify-end space-x-3">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                isLoading={isSubmitting}
                            >
                                Add Table
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddTableModal;