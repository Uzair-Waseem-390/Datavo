import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useSchema } from './hooks/useSchema';
import Container from '../../../components/layout/Container';
import PageTransition from '../../../components/layout/PageTransition';
import Button from '../../../components/common/Button';
import Alert from '../../../components/common/Alert';
import TableListManager from './components/TableListManager';
import SchemaVersionHistory from './components/SchemaVersionHistory';

const TablePlanning = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const {
        tablePlan,
        versions,
        loading,
        generating,
        error,
        success,
        generateTablePlan,
        addTable,
        removeTable,
        renameTable,
        approveTablePlan,
        rollbackToVersion
    } = useSchema(projectId);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    const handleApprove = async () => {
        try {
            const result = await approveTablePlan();
            console.log('Approval result:', result); // Debug log
            
            if (result && result.new_phase) {
                // Show success message briefly then navigate
                setTimeout(() => {
                    navigate(`/project/${projectId}/schema`);
                }, 1500);
            }
        } catch (err) {
            console.error('Approval failed:', err);
            // Error is already handled in the hook
        }
    };

    const handleRollback = async (versionId) => {
        if (window.confirm('Are you sure you want to rollback to this version? This will replace your current table plan.')) {
            try {
                await rollbackToVersion(versionId);
            } catch (err) {
                console.error('Rollback failed:', err);
            }
        }
    };

    const handleViewVersion = async (versionId) => {
        // You could show a modal with version details
        console.log('View version:', versionId);
    };

    if (loading) {
        return (
            <Container>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading table plan...</p>
                    </div>
                </div>
            </Container>
        );
    }

    return (
        <PageTransition>
            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                    <Container>
                        <div className="flex items-center justify-between h-16">
                            <div className="flex items-center space-x-4">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                    title="Go back"
                                >
                                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                    </svg>
                                </button>
                                <div>
                                    <h1 className="text-xl font-semibold text-gray-900">
                                        Table Planning
                                    </h1>
                                    <p className="text-sm text-gray-500">
                                        Define the tables for your database schema
                                    </p>
                                </div>
                                {tablePlan.version_number > 1 && (
                                    <span className="ml-4 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                                        Version {tablePlan.version_number}
                                    </span>
                                )}
                            </div>
                        </div>
                    </Container>
                </div>

                <Container size="lg">
                    <div className="py-6">
                        {/* Success Message */}
                        {success && (
                            <div className="mb-6">
                                <Alert 
                                    type="success" 
                                    message={success}
                                    onClose={() => setSuccess(null)}
                                />
                                {success.includes('approved') && (
                                    <div className="mt-2 text-sm text-green-600">
                                        Redirecting to schema generation...
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="mb-6">
                                <Alert 
                                    type="error" 
                                    message={error}
                                    onClose={() => setError(null)}
                                />
                            </div>
                        )}

                        {/* Main Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                            {/* Left Sidebar */}
                            <div className="lg:col-span-1 space-y-6">
                                <div className="bg-white rounded-lg border border-gray-200 p-4">
                                    <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Stats</h3>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Tables:</span>
                                            <span className="font-medium">{tablePlan.tables.length}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Version:</span>
                                            <span className="font-medium">{tablePlan.version_number}</span>
                                        </div>
                                    </div>
                                </div>

                                <SchemaVersionHistory
                                    versions={versions}
                                    currentVersion={tablePlan.version_number}
                                    onRollback={handleRollback}
                                    onViewVersion={handleViewVersion}
                                />
                            </div>

                            {/* Main Content */}
                            <div className="lg:col-span-3">
                                <TableListManager
                                    tables={tablePlan.tables}
                                    onGenerate={generateTablePlan}
                                    onAdd={addTable}
                                    onRemove={removeTable}
                                    onRename={renameTable}
                                    onApprove={handleApprove}
                                    isGenerating={generating}
                                    canApprove={tablePlan.tables.length > 0}
                                />
                            </div>
                        </div>
                    </div>
                </Container>
            </div>
        </PageTransition>
    );
};

export default TablePlanning;