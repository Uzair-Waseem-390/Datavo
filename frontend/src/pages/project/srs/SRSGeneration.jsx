import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useSRS } from './hooks/useSRS';
import Container from '../../../components/layout/Container';
import PageTransition from '../../../components/layout/PageTransition';
import Button from '../../../components/common/Button';
import Alert from '../../../components/common/Alert';
import SRSSectionCard from './components/SRSSectionCard';
import SRSProgressBar from './components/SRSProgressBar';
import SRSVersionHistory from './components/SRSVersionHistory';
import SectionNavigation from './components/SectionNavigation';
import SectionEditor from './components/SectionEditor';
import { SRS_SECTIONS } from '../../../constants/srsSections';

const SRSGeneration = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    
    const {
        sections,
        versions,
        currentVersion,
        progress,
        isGenerating,
        generatingSection,
        loading,
        error,
        generateAllSections,
        generateSection,
        reviseSection,
        approveSRS,
        rollbackToVersion,
        loadVersion,
        refreshSRS
    } = useSRS(projectId);

    const [selectedSection, setSelectedSection] = useState(null);
    const [editingSection, setEditingSection] = useState(null);
    const [isApproving, setIsApproving] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    const handleGenerateAll = async () => {
        if (!window.confirm('This will generate all SRS sections. This may take a few moments. Continue?')) {
            return;
        }
        
        try {
            await generateAllSections();
            setSuccessMessage('✅ All sections generated successfully!');
            setTimeout(() => setSuccessMessage(''), 5000);
        } catch (err) {
            // Error handled in hook
        }
    };

    const handleGenerateSection = async (sectionName) => {
        try {
            await generateSection(sectionName);
            setSuccessMessage(`✅ ${sectionName} generated successfully!`);
            setTimeout(() => setSuccessMessage(''), 5000);
        } catch (err) {
            // Error handled in hook
        }
    };

    const handleEditSection = (section) => {
        setEditingSection(section);
    };

    const handleSubmitRevision = async (changeRequest) => {
        try {
            await reviseSection(editingSection.section_name, changeRequest);
            setEditingSection(null);
            setSuccessMessage('✅ Section revised successfully!');
            setTimeout(() => setSuccessMessage(''), 5000);
        } catch (err) {
            // Error handled in hook
        }
    };

    const handleApprove = async () => {
        if (!window.confirm('Are you sure you want to approve this SRS and move to Schema Planning?')) {
            return;
        }
        
        setIsApproving(true);
        try {
            const result = await approveSRS();
            setSuccessMessage('✅ SRS approved! Moving to Schema Planning...');
            setTimeout(() => {
                navigate(`/project/${projectId}/schema/plan`);
            }, 2000);
        } catch (err) {
            // Error handled in hook
        } finally {
            setIsApproving(false);
        }
    };

    const handleRollback = async (versionId) => {
        if (window.confirm('Are you sure you want to rollback to this version? This will create a new version with the old content.')) {
            try {
                await rollbackToVersion(versionId);
                setSuccessMessage('✅ Rollback successful!');
                setTimeout(() => setSuccessMessage(''), 5000);
            } catch (err) {
                // Error handled in hook
            }
        }
    };

    const handleViewVersion = async (versionId) => {
        try {
            const version = await loadVersion(versionId);
            // You could show a modal with version details
            console.log('Version:', version);
        } catch (err) {
            // Error handled in hook
        }
    };

    if (loading) {
        return (
            <Container>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading SRS document...</p>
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
                                        Software Requirements Specification
                                    </h1>
                                    <p className="text-sm text-gray-500">
                                        Generate and review SRS sections
                                    </p>
                                </div>
                                {currentVersion && (
                                    <span className="ml-4 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                                        Version {currentVersion}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center space-x-3">
                                <Button
                                    variant="secondary"
                                    onClick={handleGenerateAll}
                                    isLoading={isGenerating}
                                    disabled={isGenerating || progress.isComplete}
                                >
                                    {isGenerating ? 'Generating...' : 'Generate All Sections'}
                                </Button>
                                {progress.isComplete && (
                                    <Button
                                        variant="primary"
                                        onClick={handleApprove}
                                        isLoading={isApproving}
                                        className="px-6"
                                    >
                                        {isApproving ? 'Approving...' : '✓ Approve & Continue'}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </Container>
                </div>

                <Container size="lg">
                    <div className="py-6">
                        {/* Success Message */}
                        {successMessage && (
                            <div className="mb-6">
                                <Alert 
                                    type="success" 
                                    message={successMessage}
                                    onClose={() => setSuccessMessage('')}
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

                        {/* Main Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                            {/* Left Sidebar - Navigation */}
                            <div className="lg:col-span-1 space-y-6">
                                <SectionNavigation
                                    sections={sections}
                                    currentSection={selectedSection}
                                    onSelectSection={setSelectedSection}
                                />
                                
                                <SRSVersionHistory
                                    versions={versions}
                                    currentVersion={currentVersion}
                                    onRollback={handleRollback}
                                    onViewVersion={handleViewVersion}
                                />

                                {/* Quick Stats */}
                                <div className="bg-white rounded-lg border border-gray-200 p-4">
                                    <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Stats</h3>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Total Sections:</span>
                                            <span className="font-medium">{progress.totalSections}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Generated:</span>
                                            <span className="font-medium text-green-600">{progress.generatedSections.length}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Remaining:</span>
                                            <span className="font-medium text-orange-600">{progress.remainingSections.length}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Main Content - Sections */}
                            <div className="lg:col-span-3 space-y-6">
                                {/* Progress Bar */}
                                <SRSProgressBar progress={progress} />

                                {/* Editing Section */}
                                {editingSection ? (
                                    <SectionEditor
                                        section={editingSection}
                                        onSubmit={handleSubmitRevision}
                                        onCancel={() => setEditingSection(null)}
                                        isSubmitting={generatingSection === editingSection.section_name}
                                    />
                                ) : (
                                    <>
                                        {/* Section List */}
                                        {sections.length === 0 ? (
                                            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                                                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                </div>
                                                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                                    No Sections Generated Yet
                                                </h3>
                                                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                                                    Click the "Generate All Sections" button above to create your SRS document, or select individual sections from the navigation to generate them one by one.
                                                </p>
                                                <div className="flex justify-center space-x-4">
                                                    <Button
                                                        variant="primary"
                                                        onClick={handleGenerateAll}
                                                        isLoading={isGenerating}
                                                    >
                                                        {isGenerating ? 'Generating...' : 'Generate All Sections'}
                                                    </Button>
                                                    <Button
                                                        variant="secondary"
                                                        onClick={() => setSelectedSection(SRS_SECTIONS[0].name)}
                                                    >
                                                        Start with First Section
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {sections
                                                    .sort((a, b) => {
                                                        const orderA = SRS_SECTIONS.find(s => s.name === a.section_name)?.order || 99;
                                                        const orderB = SRS_SECTIONS.find(s => s.name === b.section_name)?.order || 99;
                                                        return orderA - orderB;
                                                    })
                                                    .map((section) => (
                                                        <SRSSectionCard
                                                            key={section.section_id}
                                                            section={section}
                                                            onEdit={handleEditSection}
                                                            onRegenerate={handleGenerateSection}
                                                            isGenerating={generatingSection === section.section_name}
                                                            isSelected={selectedSection === section.section_name}
                                                            onClick={() => setSelectedSection(section.section_name)}
                                                        />
                                                    ))
                                                }

                                                {/* Generate remaining sections button */}
                                                {progress.remainingSections.length > 0 && (
                                                    <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <h4 className="text-sm font-medium text-blue-800">
                                                                    {progress.remainingSections.length} Section{progress.remainingSections.length > 1 ? 's' : ''} Remaining
                                                                </h4>
                                                                <p className="text-xs text-blue-600 mt-1">
                                                                    Generate remaining sections to complete the SRS
                                                                </p>
                                                            </div>
                                                            <Button
                                                                variant="primary"
                                                                size="sm"
                                                                onClick={() => handleGenerateSection(progress.remainingSections[0])}
                                                                disabled={isGenerating}
                                                            >
                                                                Generate Next
                                                            </Button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </Container>
            </div>
        </PageTransition>
    );
};

export default SRSGeneration;