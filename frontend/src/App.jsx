// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Dashboard
import Dashboard from './pages/dashboard/Dashboard';

// Project Pages
import NewProject from './pages/project/NewProject';
import ElicitationChat from './pages/project/elicitation/ElicitationChat';
import SRSGeneration from './pages/project/srs/SRSGeneration';

// Schema Pages
import TablePlanning from './pages/project/schema/TablePlanning';
import SchemaGeneration from './pages/project/schema/SchemaGeneration';
import ProjectExport from './pages/project/export/ProjectExport';

// Constants
import { ROUTES } from './constants/routes';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-gray-600 mt-4">Loading your workspace...</p>
                </div>
            </div>
        );
    }

    return isAuthenticated ? children : <Navigate to={ROUTES.LOGIN} />;
};

// Public Route Component (redirects to dashboard if already authenticated)
const PublicRoute = ({ children }) => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-gray-600 mt-4">Loading...</p>
                </div>
            </div>
        );
    }

    return isAuthenticated ? <Navigate to={ROUTES.DASHBOARD} /> : children;
};

// Main App Content with Routes
const AppContent = () => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path={ROUTES.LOGIN} element={
                <PublicRoute>
                    <Login />
                </PublicRoute>
            } />
            
            <Route path={ROUTES.REGISTER} element={
                <PublicRoute>
                    <Register />
                </PublicRoute>
            } />

            {/* Protected Routes */}
            <Route path={ROUTES.DASHBOARD} element={
                <ProtectedRoute>
                    <Dashboard />
                </ProtectedRoute>
            } />

            <Route path={ROUTES.NEW_PROJECT} element={
                <ProtectedRoute>
                    <NewProject />
                </ProtectedRoute>
            } />

            <Route path={ROUTES.PROJECT_ELICITATION} element={
                <ProtectedRoute>
                    <ElicitationChat />
                </ProtectedRoute>
            } />

            <Route path={ROUTES.PROJECT_SRS} element={
                <ProtectedRoute>
                    <SRSGeneration />
                </ProtectedRoute>
            } />

            <Route path={ROUTES.PROJECT_SCHEMA_PLAN} element={
                <ProtectedRoute>
                    <TablePlanning />
                </ProtectedRoute>
            } />

            <Route path={ROUTES.PROJECT_SCHEMA} element={
                <ProtectedRoute>
                    <SchemaGeneration />
                </ProtectedRoute>
            } />

            <Route path={ROUTES.PROJECT_EXPORT} element={
                <ProtectedRoute>
                    <ProjectExport />
                </ProtectedRoute>
            } />

            {/* Redirect root to dashboard */}
            <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} />} />

            {/* 404 - Not Found */}
            <Route path="*" element={
                <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                    <div className="text-center max-w-md mx-auto p-8">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg mb-6">
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">404</h1>
                        <p className="text-xl text-gray-600 mb-2">Page Not Found</p>
                        <p className="text-gray-500 mb-8">
                            The page you're looking for doesn't exist or has been moved.
                        </p>
                        <button
                            onClick={() => window.location.href = ROUTES.DASHBOARD}
                            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium shadow-lg shadow-blue-500/25"
                        >
                            Return to Dashboard
                        </button>
                    </div>
                </div>
            } />
        </Routes>
    );
};

// Main App Component
function App() {
    return (
        <Router
            future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
            }}
        >
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </Router>
    );
}

export default App;







// // Auth Pages
// import Login from './pages/auth/Login';
// import Register from './pages/auth/Register';

// // Dashboard
// import Dashboard from './pages/dashboard/Dashboard';

// // Project Pages
// import NewProject from './pages/project/NewProject';
// import ElicitationChat from './pages/project/elicitation/ElicitationChat';
// import SRSGeneration from './pages/project/srs/SRSGeneration';

// // Schema Pages
// import TablePlanning from './pages/project/schema/TablePlanning';
// import SchemaGeneration from './pages/project/schema/SchemaGeneration';

// // Constants
// import { ROUTES } from './constants/routes';
// import ProjectExport from './pages/project/export/ProjectExport';

// // Protected Route Component
// const ProtectedRoute = ({ children }) => {
//     const { isAuthenticated, isLoading } = useAuth();

//     if (isLoading) {
//         return (
//             <div className="min-h-screen flex items-center justify-center">
//                 <div className="text-center">
//                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
//                     <p className="text-gray-600 mt-4">Loading...</p>
//                 </div>
//             </div>
//         );
//     }

//     return isAuthenticated ? children : <Navigate to={ROUTES.LOGIN} />;
// };

// // Public Route Component
// const PublicRoute = ({ children }) => {
//     const { isAuthenticated, isLoading } = useAuth();

//     if (isLoading) {
//         return (
//             <div className="min-h-screen flex items-center justify-center">
//                 <div className="text-center">
//                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
//                     <p className="text-gray-600 mt-4">Loading...</p>
//                 </div>
//             </div>
//         );
//     }

//     return isAuthenticated ? <Navigate to={ROUTES.DASHBOARD} /> : children;
// };

// function AppContent() {
//     return (
//         <Routes>
//             {/* Public Routes */}
//             <Route path={ROUTES.LOGIN} element={
//                 <PublicRoute>
//                     <Login />
//                 </PublicRoute>
//             } />
//             <Route path={ROUTES.REGISTER} element={
//                 <PublicRoute>
//                     <Register />
//                 </PublicRoute>
//             } />

//             {/* Protected Routes */}
//             <Route path={ROUTES.DASHBOARD} element={
//                 <ProtectedRoute>
//                     <Dashboard />
//                 </ProtectedRoute>
//             } />

//             <Route path={ROUTES.NEW_PROJECT} element={
//                 <ProtectedRoute>
//                     <NewProject />
//                 </ProtectedRoute>
//             } />

//             <Route path={ROUTES.PROJECT_ELICITATION} element={
//                 <ProtectedRoute>
//                     <ElicitationChat />
//                 </ProtectedRoute>
//             } />

//             <Route path={ROUTES.PROJECT_SRS} element={
//                 <ProtectedRoute>
//                     <SRSGeneration />
//                 </ProtectedRoute>
//             } />

//             <Route path={ROUTES.PROJECT_SCHEMA_PLAN} element={
//                 <ProtectedRoute>
//                     <TablePlanning />
//                 </ProtectedRoute>
//             } />

//             <Route path={ROUTES.PROJECT_EXPORT} element={
//                 <ProtectedRoute>
//                     <ProjectExport />
//                 </ProtectedRoute>
//             } />

//             <Route path={ROUTES.PROJECT_SCHEMA} element={
//                 <ProtectedRoute>
//                     <SchemaGeneration />
//                 </ProtectedRoute>
//             } />

//             {/* Redirect root to dashboard */}
//             <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} />} />

//             {/* 404 */}
//             <Route path="*" element={
//                 <div className="min-h-screen flex items-center justify-center">
//                     <div className="text-center">
//                         <h1 className="text-4xl font-bold text-gray-900">404</h1>
//                         <p className="text-gray-600 mt-2">Page not found</p>
//                         <button
//                             onClick={() => window.location.href = '/dashboard'}
//                             className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//                         >
//                             Go to Dashboard
//                         </button>
//                     </div>
//                 </div>
//             } />
//         </Routes>
//     );
// }


// function App() {
//     return (
//         <Router
//             future={{
//                 v7_startTransition: true,
//                 v7_relativeSplatPath: true,
//             }}
//         >
//             <AuthProvider>
//                 <AppContent />
//             </AuthProvider>
//         </Router>
//     );
// }

// export default App;