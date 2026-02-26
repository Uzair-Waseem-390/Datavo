import axiosInstance from './axiosInstance';

export const projectService = {
    // Create new project
    createProject: async (projectData) => {
        try {
            const response = await axiosInstance.post('/projects/', projectData);
            return response.data;
        } catch (error) {
            console.error('Error creating project:', error);
            throw error;
        }
    },

    // Get all projects for current user
    getUserProjects: async () => {
        try {
            const response = await axiosInstance.get('/projects/');
            console.log('Projects API response:', response.data); // Debug log
            return response.data;
        } catch (error) {
            console.error('Error fetching projects:', error);
            throw error;
        }
    },

    // Get single project
    getProject: async (projectId) => {
        try {
            const response = await axiosInstance.get(`/projects/${projectId}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching project:', error);
            throw error;
        }
    },

    // Update project
    updateProject: async (projectId, projectData) => {
        try {
            const response = await axiosInstance.put(`/projects/${projectId}`, projectData);
            return response.data;
        } catch (error) {
            console.error('Error updating project:', error);
            throw error;
        }
    },

    // Delete project
    deleteProject: async (projectId) => {
        try {
            const response = await axiosInstance.delete(`/projects/${projectId}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting project:', error);
            throw error;
        }
    }
};