// src/constants/routes.js
export const ROUTES = {
    // Auth routes
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
    
    // Protected routes
    DASHBOARD: '/dashboard',
    PROJECT: '/project/:id',
    PROJECT_ELICITATION: '/project/:id/elicitation',
    PROJECT_SRS: '/project/:id/srs',
    PROJECT_SCHEMA: '/project/:id/schema',
    PROJECT_EXPORT: '/project/:id/export',
    
    // Settings
    SETTINGS: '/settings',
    API_KEY_SETTINGS: '/settings/api-key',
};