import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { projectService } from '../../services/projectService';
import Container from '../../components/layout/Container';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import PageTransition from '../../components/layout/PageTransition';
import ProjectStatus from '../../components/project/ProjectStatus';

// Simple SVG icons instead of lucide-react to avoid any issues
const PlusIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
);

const ClockIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const CalendarIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const Dashboard = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, logout } = useAuth();
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        loadProjects();
    }, [isAuthenticated, navigate]);

    const loadProjects = async () => {
        try {
            const data = await projectService.getUserProjects();
            console.log('Projects data:', data); // Log to see the actual structure
            
            // Handle different response structures
            if (Array.isArray(data)) {
                setProjects(data);
            } else if (data && typeof data === 'object') {
                // If it's an object with a projects/items property
                if (data.projects && Array.isArray(data.projects)) {
                    setProjects(data.projects);
                } else if (data.items && Array.isArray(data.items)) {
                    setProjects(data.items);
                } else {
                    // If it's a single project object, wrap in array
                    setProjects([data]);
                }
            } else {
                setProjects([]);
            }
        } catch (err) {
            console.error('Failed to load projects:', err);
            setError(err.response?.data?.detail || 'Failed to load projects');
            setProjects([]); // Ensure projects is always an array
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateProject = () => {
        navigate('/project/new');
    };

    const handleProjectClick = (projectId, phase) => {
        if (phase === 'PHASE_ELICITATION') {
            navigate(`/project/${projectId}/elicitation`);
        } else if (phase === 'PHASE_SRS_GENERATION' || phase === 'PHASE_SRS_REVIEW') {
            navigate(`/project/${projectId}/srs`);
        } else if (phase === 'PHASE_SCHEMA_PLANNING') {
            navigate(`/project/${projectId}/schema/plan`);
        } else if (phase === 'PHASE_SCHEMA_GENERATION' || phase === 'PHASE_SCHEMA_REVIEW') {
            navigate(`/project/${projectId}/schema`);
        } else if (phase === 'PHASE_FINALIZED') {
            navigate(`/project/${projectId}/export`);
        } else {
            navigate(`/project/${projectId}`);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Debug log
    useEffect(() => {
        console.log('Current projects state:', projects);
    }, [projects]);

    if (isLoading) {
        return (
            <Container>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading your projects...</p>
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
                            <div>
                                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                    Datavo
                                </h1>
                            </div>
                            <div className="flex items-center space-x-4">
                                <span className="text-sm text-gray-600">
                                    Welcome, {user?.full_name || 'User'}
                                </span>
                                <Button variant="ghost" size="sm" onClick={handleLogout}>
                                    Sign Out
                                </Button>
                            </div>
                        </div>
                    </Container>
                </div>

                <Container>
                    <div className="py-8">
                        {/* Header with Create Button */}
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900">
                                    Your Projects
                                </h2>
                                <p className="text-gray-600 mt-1">
                                    Manage your database architecture projects
                                </p>
                            </div>
                            <Button 
                                variant="primary" 
                                onClick={handleCreateProject}
                                className="flex items-center space-x-2"
                            >
                                <PlusIcon />
                                <span>New Project</span>
                            </Button>
                        </div>

                        {/* Error Alert */}
                        {error && (
                            <div className="mb-6">
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                    <p className="text-sm text-red-600">{error}</p>
                                </div>
                            </div>
                        )}

                        {/* Projects Grid */}
                        {!projects || projects.length === 0 ? (
                            <Card padding="lg" className="text-center py-12">
                                <div className="flex flex-col items-center">
                                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                                        <PlusIcon />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                        No projects yet
                                    </h3>
                                    <p className="text-gray-500 mb-6 max-w-md">
                                        Create your first project to start building database schemas with AI assistance.
                                    </p>
                                    <Button variant="primary" onClick={handleCreateProject}>
                                        Create Your First Project
                                    </Button>
                                </div>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {projects.map((project) => {
                                    // Ensure project has required fields
                                    if (!project) return null;
                                    
                                    return (
                                        <Card 
                                            key={project.project_id || project.id || Math.random()} 
                                            hover 
                                            padding="lg"
                                            onClick={() => handleProjectClick(
                                                project.project_id || project.id, 
                                                project.phase || project.current_phase
                                            )}
                                            className="cursor-pointer"
                                        >
                                            <div className="flex flex-col h-full">
                                                <div className="flex items-start justify-between mb-3">
                                                    <h3 className="text-lg font-semibold text-gray-900">
                                                        {project.name || 'Untitled Project'}
                                                    </h3>
                                                    <ProjectStatus phase={project.phase || project.current_phase} />
                                                </div>
                                                
                                                {project.description && (
                                                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                                        {project.description}
                                                    </p>
                                                )}
                                                
                                                <div className="mt-auto">
                                                    <div className="flex items-center space-x-4 text-xs text-gray-400">
                                                        <div className="flex items-center space-x-1">
                                                            <CalendarIcon />
                                                            <span>
                                                                {project.created_at 
                                                                    ? new Date(project.created_at).toLocaleDateString()
                                                                    : 'N/A'}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center space-x-1">
                                                            <ClockIcon />
                                                            <span>
                                                                {project.updated_at 
                                                                    ? new Date(project.updated_at).toLocaleDateString()
                                                                    : 'N/A'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </Container>
            </div>
        </PageTransition>
    );
};

export default Dashboard;