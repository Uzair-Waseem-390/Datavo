import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { projectService } from '../../services/projectService';
import Container from '../../components/layout/Container';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import PageTransition from '../../components/layout/PageTransition';
import ProjectStatus from '../../components/project/ProjectStatus';
import { Plus, Clock, Calendar, Database, LogOut } from 'lucide-react';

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
            console.log('Projects data:', data);

            if (Array.isArray(data)) {
                setProjects(data);
            } else if (data && typeof data === 'object') {
                if (data.projects && Array.isArray(data.projects)) {
                    setProjects(data.projects);
                } else if (data.items && Array.isArray(data.items)) {
                    setProjects(data.items);
                } else {
                    setProjects([data]);
                }
            } else {
                setProjects([]);
            }
        } catch (err) {
            console.error('Failed to load projects:', err);
            setError(err.response?.data?.detail || 'Failed to load projects');
            setProjects([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateProject = () => navigate('/project/new');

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

    useEffect(() => {
        console.log('Current projects state:', projects);
    }, [projects]);

    // ── Loading ──────────────────────────────────────────────
    if (isLoading) {
        return (
            <div className="min-h-screen bg-stone-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 mx-auto mb-4 relative">
                        <div
                            className="w-10 h-10 rounded-full border-2 border-stone-200 border-t-neutral-900 animate-spin"
                        />
                    </div>
                    <p className="text-sm text-neutral-500">Loading your projects…</p>
                </div>
            </div>
        );
    }

    // ── Main ──────────────────────────────────────────────────
    return (
        <PageTransition>
            <div className="min-h-screen bg-stone-50">

                {/* ── Top Nav ── */}
                <header className="bg-white border-b border-stone-200 sticky top-0 z-20">
                    <Container>
                        <div className="flex items-center justify-between h-14">
                            {/* Logo */}
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-md bg-neutral-950 flex items-center justify-center flex-shrink-0">
                                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                        <rect x="1" y="1" width="6" height="6" rx="1.2" fill="white"/>
                                        <rect x="9" y="1" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                                        <rect x="1" y="9" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                                        <rect x="9" y="9" width="6" height="6" rx="1.2" fill="white"/>
                                    </svg>
                                </div>
                                <span className="text-sm font-bold text-neutral-900 tracking-tight">Datavo</span>
                            </div>

                            {/* Right side */}
                            <div className="flex items-center gap-3">
                                {/* Avatar + name */}
                                <div className="flex items-center gap-2.5">
                                    <div className="w-7 h-7 rounded-full bg-neutral-100 border border-stone-200 flex items-center justify-center">
                                        <span className="text-xs font-semibold text-neutral-600">
                                            {(user?.full_name || 'U').charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <span className="text-sm text-neutral-600 hidden sm:block">
                                        {user?.full_name || 'User'}
                                    </span>
                                </div>

                                <div className="w-px h-4 bg-stone-200" />

                                <button
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 transition-colors duration-150 cursor-pointer"
                                >
                                    <LogOut size={13} strokeWidth={1.8} />
                                    <span className="hidden sm:block">Sign Out</span>
                                </button>
                            </div>
                        </div>
                    </Container>
                </header>

                {/* ── Body ── */}
                <Container>
                    <div className="py-10">

                        {/* Page header */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                            <div>
                                <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">
                                    Your Projects
                                </h1>
                                <p className="text-sm text-neutral-500 mt-0.5">
                                    Manage your database architecture projects
                                </p>
                            </div>
                            <Button
                                variant="primary"
                                size="md"
                                onClick={handleCreateProject}
                                className="flex items-center gap-2 self-start sm:self-auto"
                            >
                                <Plus size={15} strokeWidth={2.2} />
                                New Project
                            </Button>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex items-center gap-2.5">
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0">
                                    <circle cx="7" cy="7" r="6" stroke="#dc2626" strokeWidth="1.3"/>
                                    <path d="M7 4.5V7.5M7 9.5h.01" stroke="#dc2626" strokeWidth="1.3" strokeLinecap="round"/>
                                </svg>
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        )}

                        {/* ── Empty state ── */}
                        {!projects || projects.length === 0 ? (
                            <div className="bg-white border border-stone-200 rounded-2xl py-20 px-8 text-center shadow-sm">
                                <div className="w-14 h-14 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto mb-5">
                                    <Database size={22} strokeWidth={1.5} className="text-neutral-400" />
                                </div>
                                <h3 className="text-base font-semibold text-neutral-900 mb-1.5">
                                    No projects yet
                                </h3>
                                <p className="text-sm text-neutral-500 max-w-xs mx-auto mb-6 leading-relaxed">
                                    Create your first project to start building database schemas with AI assistance.
                                </p>
                                <Button variant="primary" onClick={handleCreateProject}>
                                    Create Your First Project
                                </Button>
                            </div>

                        ) : (
                            /* ── Projects grid ── */
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                {projects.map((project) => {
                                    if (!project) return null;
                                    const id    = project.project_id || project.id;
                                    const phase = project.phase || project.current_phase;

                                    return (
                                        <div
                                            key={id || Math.random()}
                                            onClick={() => handleProjectClick(id, phase)}
                                            className="group bg-white border border-stone-200 rounded-xl p-6 shadow-sm hover:shadow-md hover:border-stone-300 transition-all duration-200 cursor-pointer flex flex-col"
                                        >
                                            {/* Top row */}
                                            <div className="flex items-start justify-between gap-3 mb-3">
                                                <h3 className="text-sm font-semibold text-neutral-900 leading-snug group-hover:text-neutral-700 transition-colors">
                                                    {project.name || 'Untitled Project'}
                                                </h3>
                                                <ProjectStatus phase={phase} />
                                            </div>

                                            {/* Description */}
                                            {project.description && (
                                                <p className="text-xs text-neutral-500 leading-relaxed mb-4 line-clamp-2">
                                                    {project.description}
                                                </p>
                                            )}

                                            {/* Footer dates */}
                                            <div className="mt-auto pt-4 border-t border-stone-100 flex items-center gap-4">
                                                <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                                                    <Calendar size={12} strokeWidth={1.8} />
                                                    <span>
                                                        {project.created_at
                                                            ? new Date(project.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                                                            : 'N/A'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                                                    <Clock size={12} strokeWidth={1.8} />
                                                    <span>
                                                        {project.updated_at
                                                            ? new Date(project.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                                                            : 'N/A'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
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


// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../../context/AuthContext';
// import { projectService } from '../../services/projectService';
// import Container from '../../components/layout/Container';
// import Button from '../../components/common/Button';
// import Card from '../../components/common/Card';
// import PageTransition from '../../components/layout/PageTransition';
// import ProjectStatus from '../../components/project/ProjectStatus';

// // Simple SVG icons instead of lucide-react to avoid any issues
// const PlusIcon = () => (
//     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
//     </svg>
// );

// const ClockIcon = () => (
//     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
//     </svg>
// );

// const CalendarIcon = () => (
//     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
//     </svg>
// );

// const Dashboard = () => {
//     const navigate = useNavigate();
//     const { user, isAuthenticated, logout } = useAuth();
//     const [projects, setProjects] = useState([]);
//     const [isLoading, setIsLoading] = useState(true);
//     const [error, setError] = useState('');

//     useEffect(() => {
//         if (!isAuthenticated) {
//             navigate('/login');
//             return;
//         }
//         loadProjects();
//     }, [isAuthenticated, navigate]);

//     const loadProjects = async () => {
//         try {
//             const data = await projectService.getUserProjects();
//             console.log('Projects data:', data); // Log to see the actual structure
            
//             // Handle different response structures
//             if (Array.isArray(data)) {
//                 setProjects(data);
//             } else if (data && typeof data === 'object') {
//                 // If it's an object with a projects/items property
//                 if (data.projects && Array.isArray(data.projects)) {
//                     setProjects(data.projects);
//                 } else if (data.items && Array.isArray(data.items)) {
//                     setProjects(data.items);
//                 } else {
//                     // If it's a single project object, wrap in array
//                     setProjects([data]);
//                 }
//             } else {
//                 setProjects([]);
//             }
//         } catch (err) {
//             console.error('Failed to load projects:', err);
//             setError(err.response?.data?.detail || 'Failed to load projects');
//             setProjects([]); // Ensure projects is always an array
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     const handleCreateProject = () => {
//         navigate('/project/new');
//     };

//     const handleProjectClick = (projectId, phase) => {
//         if (phase === 'PHASE_ELICITATION') {
//             navigate(`/project/${projectId}/elicitation`);
//         } else if (phase === 'PHASE_SRS_GENERATION' || phase === 'PHASE_SRS_REVIEW') {
//             navigate(`/project/${projectId}/srs`);
//         } else if (phase === 'PHASE_SCHEMA_PLANNING') {
//             navigate(`/project/${projectId}/schema/plan`);
//         } else if (phase === 'PHASE_SCHEMA_GENERATION' || phase === 'PHASE_SCHEMA_REVIEW') {
//             navigate(`/project/${projectId}/schema`);
//         } else if (phase === 'PHASE_FINALIZED') {
//             navigate(`/project/${projectId}/export`);
//         } else {
//             navigate(`/project/${projectId}`);
//         }
//     };

//     const handleLogout = () => {
//         logout();
//         navigate('/login');
//     };

//     // Debug log
//     useEffect(() => {
//         console.log('Current projects state:', projects);
//     }, [projects]);

//     if (isLoading) {
//         return (
//             <Container>
//                 <div className="min-h-screen flex items-center justify-center">
//                     <div className="text-center">
//                         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
//                         <p className="text-gray-600 mt-4">Loading your projects...</p>
//                     </div>
//                 </div>
//             </Container>
//         );
//     }

//     return (
//         <PageTransition>
//             <div className="min-h-screen bg-gray-50">
//                 {/* Header */}
//                 <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
//                     <Container>
//                         <div className="flex items-center justify-between h-16">
//                             <div>
//                                 <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
//                                     Datavo
//                                 </h1>
//                             </div>
//                             <div className="flex items-center space-x-4">
//                                 <span className="text-sm text-gray-600">
//                                     Welcome, {user?.full_name || 'User'}
//                                 </span>
//                                 <Button variant="ghost" size="sm" onClick={handleLogout}>
//                                     Sign Out
//                                 </Button>
//                             </div>
//                         </div>
//                     </Container>
//                 </div>

//                 <Container>
//                     <div className="py-8">
//                         {/* Header with Create Button */}
//                         <div className="flex justify-between items-center mb-8">
//                             <div>
//                                 <h2 className="text-3xl font-bold text-gray-900">
//                                     Your Projects
//                                 </h2>
//                                 <p className="text-gray-600 mt-1">
//                                     Manage your database architecture projects
//                                 </p>
//                             </div>
//                             <Button 
//                                 variant="primary" 
//                                 onClick={handleCreateProject}
//                                 className="flex items-center space-x-2"
//                             >
//                                 <PlusIcon />
//                                 <span>New Project</span>
//                             </Button>
//                         </div>

//                         {/* Error Alert */}
//                         {error && (
//                             <div className="mb-6">
//                                 <div className="bg-red-50 border border-red-200 rounded-lg p-4">
//                                     <p className="text-sm text-red-600">{error}</p>
//                                 </div>
//                             </div>
//                         )}

//                         {/* Projects Grid */}
//                         {!projects || projects.length === 0 ? (
//                             <Card padding="lg" className="text-center py-12">
//                                 <div className="flex flex-col items-center">
//                                     <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
//                                         <PlusIcon />
//                                     </div>
//                                     <h3 className="text-lg font-semibold text-gray-900 mb-2">
//                                         No projects yet
//                                     </h3>
//                                     <p className="text-gray-500 mb-6 max-w-md">
//                                         Create your first project to start building database schemas with AI assistance.
//                                     </p>
//                                     <Button variant="primary" onClick={handleCreateProject}>
//                                         Create Your First Project
//                                     </Button>
//                                 </div>
//                             </Card>
//                         ) : (
//                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                                 {projects.map((project) => {
//                                     // Ensure project has required fields
//                                     if (!project) return null;
                                    
//                                     return (
//                                         <Card 
//                                             key={project.project_id || project.id || Math.random()} 
//                                             hover 
//                                             padding="lg"
//                                             onClick={() => handleProjectClick(
//                                                 project.project_id || project.id, 
//                                                 project.phase || project.current_phase
//                                             )}
//                                             className="cursor-pointer"
//                                         >
//                                             <div className="flex flex-col h-full">
//                                                 <div className="flex items-start justify-between mb-3">
//                                                     <h3 className="text-lg font-semibold text-gray-900">
//                                                         {project.name || 'Untitled Project'}
//                                                     </h3>
//                                                     <ProjectStatus phase={project.phase || project.current_phase} />
//                                                 </div>
                                                
//                                                 {project.description && (
//                                                     <p className="text-gray-600 text-sm mb-4 line-clamp-2">
//                                                         {project.description}
//                                                     </p>
//                                                 )}
                                                
//                                                 <div className="mt-auto">
//                                                     <div className="flex items-center space-x-4 text-xs text-gray-400">
//                                                         <div className="flex items-center space-x-1">
//                                                             <CalendarIcon />
//                                                             <span>
//                                                                 {project.created_at 
//                                                                     ? new Date(project.created_at).toLocaleDateString()
//                                                                     : 'N/A'}
//                                                             </span>
//                                                         </div>
//                                                         <div className="flex items-center space-x-1">
//                                                             <ClockIcon />
//                                                             <span>
//                                                                 {project.updated_at 
//                                                                     ? new Date(project.updated_at).toLocaleDateString()
//                                                                     : 'N/A'}
//                                                             </span>
//                                                         </div>
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </Card>
//                                     );
//                                 })}
//                             </div>
//                         )}
//                     </div>
//                 </Container>
//             </div>
//         </PageTransition>
//     );
// };

// export default Dashboard;