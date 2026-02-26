import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Container from '../../components/layout/Container';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import PageTransition from '../../components/layout/PageTransition';

const Dashboard = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, logout } = useAuth();

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <PageTransition>
            <Container>
                <div className="py-8">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                Welcome back, {user?.full_name}
                            </h1>
                            <p className="text-gray-600 mt-1">
                                Manage your database architecture projects
                            </p>
                        </div>
                        <div className="flex space-x-3">
                            <Button variant="primary">
                                New Project
                            </Button>
                            <Button variant="secondary" onClick={handleLogout}>
                                Sign Out
                            </Button>
                        </div>
                    </div>

                    {/* Projects Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Example Project Card */}
                        <Card hover padding="lg">
                            <div className="flex flex-col h-full">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        E-commerce Platform
                                    </h3>
                                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                                        In Progress
                                    </span>
                                </div>
                                <p className="text-gray-600 text-sm mb-4 flex-1">
                                    Database schema for an online store with products, orders, and customers
                                </p>
                                <div className="text-xs text-gray-400">
                                    Last updated 2 hours ago
                                </div>
                            </div>
                        </Card>

                        {/* Empty State Card */}
                        <Card padding="lg" className="border-dashed border-2 border-gray-200 bg-gray-50">
                            <div className="flex flex-col items-center justify-center h-full text-center py-8">
                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Create New Project</h3>
                                <p className="text-gray-500 text-sm mb-4">
                                    Start by creating your first database project
                                </p>
                                <Button variant="primary" size="sm">
                                    Get Started
                                </Button>
                            </div>
                        </Card>
                    </div>
                </div>
            </Container>
        </PageTransition>
    );
};

export default Dashboard;