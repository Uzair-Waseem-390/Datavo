import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useExport } from './hooks/useExport';
import Container from '../../../components/layout/Container';
import PageTransition from '../../../components/layout/PageTransition';
import Button from '../../../components/common/Button';
import Alert from '../../../components/common/Alert';
import ExportFormats from './components/ExportFormats';
import ExportOptions from './components/ExportOptions';
import SQLPreview from './components/SQLPreview';
import ExportHistory from './components/ExportHistory';

const ProjectExport = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const {
        formats,
        history,
        currentExport,
        loading,
        error,
        success,
        exportSQL,
        previewSQL,
        downloadFile,
        deleteExport,
        clearHistory,
        clearMessages
    } = useExport(projectId);

    const [selectedDialect, setSelectedDialect] = useState(null);
    const [showPreview, setShowPreview] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    const handlePreview = async (options) => {
        try {
            const result = await previewSQL(options);
            setShowPreview(true);
        } catch (err) {
            // Error handled in hook
        }
    };

    const handleExport = async (options) => {
        try {
            const result = await exportSQL(options);
            
            // Download the file if download URL is provided
            if (result.download_url) {
                const filename = `${options.dialect}_schema_${new Date().getTime()}.sql`;
                await downloadFile(result.download_url, filename);
            }
            
            setShowPreview(true);
        } catch (err) {
            // Error handled in hook
        }
    };

    const handleDownloadFromHistory = async (downloadUrl, filename) => {
        await downloadFile(downloadUrl, filename);
    };

    const handleDeleteExport = async (exportId) => {
        if (window.confirm('Are you sure you want to delete this export?')) {
            await deleteExport(exportId);
        }
    };

    const handleClearHistory = async () => {
        if (window.confirm('Are you sure you want to clear all export history?')) {
            await clearHistory();
        }
    };

    const handleClosePreview = () => {
        setShowPreview(false);
    };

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
                                        Export Database Schema
                                    </h1>
                                    <p className="text-sm text-gray-500">
                                        Download your schema as SQL for different databases
                                    </p>
                                </div>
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
                                    onClose={clearMessages}
                                />
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="mb-6">
                                <Alert 
                                    type="error" 
                                    message={error}
                                    onClose={clearMessages}
                                />
                            </div>
                        )}

                        {/* Main Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Left Column - Formats & Options */}
                            <div className="lg:col-span-1 space-y-6">
                                <ExportFormats
                                    formats={formats}
                                    selectedDialect={selectedDialect}
                                    onSelect={setSelectedDialect}
                                />
                                
                                <ExportOptions
                                    dialect={selectedDialect}
                                    onExport={handleExport}
                                    onPreview={handlePreview}
                                    isLoading={loading}
                                />

                                <ExportHistory
                                    history={history}
                                    onDownload={handleDownloadFromHistory}
                                    onDelete={handleDeleteExport}
                                    onClear={handleClearHistory}
                                />
                            </div>

                            {/* Right Column - Preview */}
                            <div className="lg:col-span-2">
                                {showPreview && currentExport ? (
                                    <SQLPreview
                                        sql={currentExport.sql}
                                        onDownload={() => {
                                            if (currentExport.download_url) {
                                                downloadFile(
                                                    currentExport.download_url,
                                                    `${currentExport.dialect}_schema.sql`
                                                );
                                            }
                                        }}
                                        onClose={handleClosePreview}
                                    />
                                ) : (
                                    <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                            </svg>
                                        </div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                            No Preview Available
                                        </h3>
                                        <p className="text-gray-500 mb-6 max-w-md mx-auto">
                                            Select a database dialect and click "Preview SQL" to see your schema.
                                        </p>
                                        {!selectedDialect && (
                                            <p className="text-sm text-amber-600">
                                                ⚠️ Please select a database dialect first
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Success Message with Project Completion */}
                        {currentExport && !showPreview && (
                            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="text-sm font-medium text-green-800">
                                            Export Complete!
                                        </h4>
                                        <p className="text-sm text-green-700 mt-1">
                                            Your schema has been exported as {currentExport.dialect} SQL with {currentExport.table_count} tables.
                                        </p>
                                    </div>
                                    <Button
                                        variant="primary"
                                        onClick={() => navigate('/dashboard')}
                                    >
                                        Back to Dashboard
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </Container>
            </div>
        </PageTransition>
    );
};

export default ProjectExport;