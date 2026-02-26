import React from 'react';
import Container from './Container';
import PageTransition from './PageTransition';

const AuthLayout = ({ children, title, subtitle }) => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
            <Container size="sm">
                <PageTransition>
                    <div className="flex flex-col items-center justify-center min-h-screen py-12">
                        {/* Logo/Brand */}
                        <div className="mb-8 text-center">
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                Datavo
                            </h1>
                            <p className="text-sm text-gray-500 mt-2">
                                AI Database Architect
                            </p>
                        </div>

                        {/* Auth Card */}
                        <div className="w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                            <div className="px-8 py-6 bg-gradient-to-r from-blue-600 to-indigo-600">
                                <h2 className="text-2xl font-semibold text-white">{title}</h2>
                                {subtitle && (
                                    <p className="text-blue-100 text-sm mt-1">{subtitle}</p>
                                )}
                            </div>
                            <div className="p-8">
                                {children}
                            </div>
                        </div>

                        {/* Footer */}
                        <p className="mt-8 text-sm text-gray-400">
                            © 2024 Datavo. All rights reserved.
                        </p>
                    </div>
                </PageTransition>
            </Container>
        </div>
    );
};

export default AuthLayout;