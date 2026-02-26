import axiosInstance from './axiosInstance';

export const elicitationService = {
    // Start elicitation (get greeting)
    startElicitation: async (projectId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/elicitation/start`);
        return response.data;
    },

    // Send message during elicitation
    sendMessage: async (projectId, message) => {
        const response = await axiosInstance.post(`/projects/${projectId}/elicitation/message`, {
            message: message
        });
        return response.data;
    },

    // Get elicitation status
    getStatus: async (projectId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/elicitation/status`);
        return response.data;
    },

    // Force complete elicitation (for testing)
    forceComplete: async (projectId) => {
        const response = await axiosInstance.post(`/projects/${projectId}/elicitation/complete`);
        return response.data;
    },

    // Check quota
    checkQuota: async () => {
        const response = await axiosInstance.get('/projects/0/elicitation/quota');
        return response.data;
    }
};