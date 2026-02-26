import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { projectService } from '../../services/projectService';
import Container from '../../components/layout/Container';
import PageTransition from '../../components/layout/PageTransition';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import Card from '../../components/common/Card';
import { ArrowLeft } from 'lucide-react';

const NewProject = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        description: ''
    });

    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState('');

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Project name is required';
        } else if (formData.name.length < 3) {
            newErrors.name = 'Project name must be at least 3 characters';
        }

        if (formData.description && formData.description.length > 500) {
            newErrors.description = 'Description must be less than 500 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            const newProject = await projectService.createProject({
                name: formData.name,
                description: formData.description || undefined
            });
            
            // Navigate to elicitation chat
            navigate(`/project/${newProject.project_id}/elicitation`);
        } catch (error) {
            setApiError(error.response?.data?.detail || 'Failed to create project');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PageTransition>
            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <div className="bg-white border-b border-gray-200">
                    <Container>
                        <div className="flex items-center space-x-4 h-16">
                            <button
                                onClick={() => navigate(-1)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5 text-gray-600" />
                            </button>
                            <h1 className="text-xl font-semibold text-gray-900">
                                Create New Project
                            </h1>
                        </div>
                    </Container>
                </div>

                <Container size="sm">
                    <div className="py-12">
                        <Card padding="lg">
                            {apiError && (
                                <div className="mb-6">
                                    <Alert type="error" message={apiError} />
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Project Name */}
                                <Input
                                    label="Project Name"
                                    name="name"
                                    type="text"
                                    placeholder="e.g., E-commerce Platform"
                                    value={formData.name}
                                    onChange={handleChange}
                                    error={errors.name}
                                    required
                                />

                                {/* Project Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Description <span className="text-gray-400">(optional)</span>
                                    </label>
                                    <textarea
                                        name="description"
                                        rows={4}
                                        placeholder="Briefly describe your project..."
                                        value={formData.description}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200"
                                    />
                                    {errors.description && (
                                        <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                                    )}
                                    <p className="text-xs text-gray-400 mt-1">
                                        Max 500 characters
                                    </p>
                                </div>

                                {/* Info Box */}
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <h4 className="text-sm font-semibold text-blue-800 mb-2">
                                        What happens next?
                                    </h4>
                                    <p className="text-sm text-blue-700">
                                        After creating your project, you'll enter the requirements elicitation phase 
                                        where our AI will ask questions to understand your database needs. This helps 
                                        generate accurate SRS and schema.
                                    </p>
                                </div>

                                {/* Submit Buttons */}
                                <div className="flex justify-end space-x-3 pt-4">
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => navigate(-1)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        isLoading={isLoading}
                                        disabled={isLoading}
                                    >
                                        Create Project
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    </div>
                </Container>
            </div>
        </PageTransition>
    );
};

export default NewProject;