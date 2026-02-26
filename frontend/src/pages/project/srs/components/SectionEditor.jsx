import React, { useState } from 'react';
import Button from '../../../../components/common/Button';

const SectionEditor = ({ section, onSubmit, onCancel, isSubmitting }) => {
    const [changeRequest, setChangeRequest] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (changeRequest.trim()) {
            onSubmit(changeRequest);
        }
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600">
                <h3 className="text-lg font-semibold text-white">
                    Revise Section: {section.section_name}
                </h3>
                <p className="text-sm text-blue-100 mt-1">
                    Request changes to this section
                </p>
            </div>
            
            <div className="p-6">
                {/* Current Content Preview */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current Content:
                    </label>
                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 max-h-60 overflow-y-auto">
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {section.content || 'No content yet'}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            What would you like to change?
                        </label>
                        <textarea
                            value={changeRequest}
                            onChange={(e) => setChangeRequest(e.target.value)}
                            placeholder="e.g., Add more details about user roles, Clarify the requirements, Include specific business rules..."
                            rows={4}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200"
                            required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Be specific about what changes you want to see
                        </p>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onCancel}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            isLoading={isSubmitting}
                            disabled={isSubmitting || !changeRequest.trim()}
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit Revision Request'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SectionEditor;