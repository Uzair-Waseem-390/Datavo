import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useSchema } from './hooks/useSchema';
import Container from '../../../components/layout/Container';
import PageTransition from '../../../components/layout/PageTransition';
import Button from '../../../components/common/Button';
import Alert from '../../../components/common/Alert';
import TableSchemaViewer from './components/TableSchemaViewer';
import SchemaProgressBar from './components/SchemaProgressBar';
import SchemaVersionHistory from './components/SchemaVersionHistory';
import SQLPreview from './components/SQLPreview';

const SchemaGeneration = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const {
        tablePlan,
        schemas,
        progress,
        versions,
        loading,
        generating,
        generatingTable,
        error,
        success,
        generateAllSchemas,
        generateTableSchema,
        reviseTableSchema,
        approveSchema,
        assembleSchema,
        rollbackToVersion
    } = useSchema(projectId);

    const [selectedTable, setSelectedTable] = useState(null);
    const [sqlAssembly, setSqlAssembly] = useState(null);
    const [showSQL, setShowSQL] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        if (schemas.length > 0 && !selectedTable) {
            setSelectedTable(schemas[0].table_name);
        }
    }, [schemas]);

    const handleGenerateAll = async () => {
        if (window.confirm('This will generate schemas for all tables. This may take a few moments. Continue?')) {
            await generateAllSchemas();
        }
    };

    const handleGenerateTable = async (tableName) => {
        await generateTableSchema(tableName);
    };

    const handleReviseTable = async (tableName, changeRequest) => {
        await reviseTableSchema(tableName, changeRequest);
    };

    const handleApprove = async () => {
        if (window.confirm('Are you sure you want to approve this schema and finalize the project?')) {
            await approveSchema();
            setSuccess('Schema approved! Project finalized.');
            setTimeout(() => {
                navigate(`/project/${projectId}/export`);
            }, 2000);
        }
    };

    const handleViewSQL = async () => {
        try {
            const assembly = await assembleSchema();
            setSqlAssembly(assembly);
            setShowSQL(true);
        } catch (err) {
            // Error handled in hook
        }
    };

    const handleDownloadSQL = () => {
        if (sqlAssembly?.sql_representation) {
            const blob = new Blob([sqlAssembly.sql_representation], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `schema_${projectId}.sql`;
            a.click();
            URL.revokeObjectURL(url);
        }
    };

    const handleRollback = async (versionId) => {
        if (window.confirm('Are you sure you want to rollback to this version? This will replace your current schema.')) {
            await rollbackToVersion(versionId);
        }
    };

    const selectedSchema = schemas.find(s => s.table_name === selectedTable);

    if (loading) {
        return (
            <Container>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading schema...</p>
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
                                        Schema Generation
                                    </h1>
                                    <p className="text-sm text-gray-500">
                                        Generate database schemas for each table
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <button
                                    onClick={handleViewSQL}
                                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                                >
                                    View SQL
                                </button>
                                <button
                                    onClick={handleGenerateAll}
                                    disabled={generating || progress.is_complete}
                                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg text-sm font-medium hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {generating ? 'Generating...' : 'Generate All'}
                                </button>
                                {progress.is_complete && (
                                    <button
                                        onClick={handleApprove}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                                    >
                                        ✓ Approve & Finalize
                                    </button>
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

                        {/* SQL Preview Modal */}
                        {showSQL && sqlAssembly && (
                            <div className="mb-6">
                                <SQLPreview
                                    sql={sqlAssembly.sql_representation}
                                    onDownload={handleDownloadSQL}
                                />
                                <div className="flex justify-end mt-2">
                                    <button
                                        onClick={() => setShowSQL(false)}
                                        className="px-4 py-2 bg-gray-600 text-white rounded-lg text-sm hover:bg-gray-700 transition-colors"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Main Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                            {/* Left Sidebar - Table List */}
                            <div className="lg:col-span-1 space-y-6">
                                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                                    <div className="px-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600">
                                        <h3 className="text-sm font-medium text-white">Tables</h3>
                                    </div>
                                    <div className="divide-y divide-gray-100">
                                        {tablePlan.tables.map((table) => {
                                            const isGenerated = schemas.some(s => s.table_name === table.name);
                                            const isSelected = selectedTable === table.name;

                                            return (
                                                <div
                                                    key={table.name}
                                                    onClick={() => setSelectedTable(table.name)}
                                                    className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors cursor-pointer ${
                                                        isSelected ? 'bg-purple-50' : ''
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className={`text-sm font-medium ${
                                                            isSelected ? 'text-purple-700' : 'text-gray-700'
                                                        }`}>
                                                            {table.name}
                                                        </span>
                                                        {isGenerated ? (
                                                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                                                                ✓ Generated
                                                            </span>
                                                        ) : (
                                                            <span
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleGenerateTable(table.name);
                                                                }}
                                                                className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full cursor-pointer hover:bg-blue-200"
                                                            >
                                                                {generatingTable === table.name ? '...' : 'Generate'}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {table.description && (
                                                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                                            {table.description}
                                                        </p>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <SchemaVersionHistory
                                    versions={versions}
                                    currentVersion={progress.plan_version}
                                    onRollback={handleRollback}
                                />
                            </div>

                            {/* Main Content - Schema Viewer */}
                            <div className="lg:col-span-3 space-y-6">
                                <SchemaProgressBar progress={progress} />

                                {selectedSchema ? (
                                    <TableSchemaViewer
                                        schema={selectedSchema}
                                        onRevise={handleReviseTable}
                                        isGenerating={generatingTable === selectedSchema.table_name}
                                    />
                                ) : (
                                    <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                                        <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                                            </svg>
                                        </div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                            No Schema Selected
                                        </h3>
                                        <p className="text-gray-500">
                                            Select a table from the left to view its schema, or generate all tables.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </Container>
            </div>
        </PageTransition>
    );
};

export default SchemaGeneration;