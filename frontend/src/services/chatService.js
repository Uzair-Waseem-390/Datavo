import axiosInstance from './axiosInstance';

export const chatService = {
    // Get chat history
    getChatHistory: async (projectId, skip = 0, limit = 50) => {
        const response = await axiosInstance.get(`/projects/${projectId}/chat/`, {
            params: { skip, limit }
        });
        return response.data;
    },

    // Get recent messages
    getRecentMessages: async (projectId, limit = 10) => {
        const response = await axiosInstance.get(`/projects/${projectId}/chat/recent`, {
            params: { limit }
        });
        return response.data;
    },

    // Clear chat history (for testing)
    clearChat: async (projectId) => {
        const response = await axiosInstance.delete(`/projects/${projectId}/chat/clear`);
        return response.data;
    }
};