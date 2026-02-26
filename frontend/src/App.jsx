// src/App.jsx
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

// Constants
import { ROUTES } from './constants/routes';
import ProjectExport from './pages/project/export/ProjectExport';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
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
    
    return isAuthenticated ? children : <Navigate to={ROUTES.LOGIN} />;
};

// Public Route Component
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

function AppContent() {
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

            <Route path={ROUTES.PROJECT_EXPORT} element={
                <ProtectedRoute>
                    <ProjectExport />
                </ProtectedRoute>
            } />
            
            <Route path={ROUTES.PROJECT_SCHEMA} element={
                <ProtectedRoute>
                    <SchemaGeneration />
                </ProtectedRoute>
            } />
            
            {/* Redirect root to dashboard */}
            <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} />} />
            
            {/* 404 */}
            <Route path="*" element={
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <h1 className="text-4xl font-bold text-gray-900">404</h1>
                        <p className="text-gray-600 mt-2">Page not found</p>
                        <button 
                            onClick={() => window.location.href = '/dashboard'}
                            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Go to Dashboard
                        </button>
                    </div>
                </div>
            } />
        </Routes>
    );
}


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