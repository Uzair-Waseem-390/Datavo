export const ROUTES = {
    // Auth routes
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
    
    // Dashboard
    DASHBOARD: '/dashboard',
    
    // Project routes
    NEW_PROJECT: '/project/new',
    PROJECT_DETAIL: '/project/:projectId',
    
    // Elicitation
    PROJECT_ELICITATION: '/project/:projectId/elicitation',
    
    // SRS (to be implemented)
    PROJECT_SRS: '/project/:projectId/srs',
    
    // Schema (to be implemented)
    PROJECT_SCHEMA_PLAN: '/project/:projectId/schema/plan',
    PROJECT_SCHEMA: '/project/:projectId/schema',
    
    // Export
    PROJECT_EXPORT: '/project/:projectId/export',
    
    // Settings
    SETTINGS: '/settings',
    API_KEY_SETTINGS: '/settings/api-key',
};