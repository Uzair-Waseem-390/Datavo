import axiosInstance from './axiosInstance';

const AUTH_BASE = '/auth';

export const authService = {
    // Register new user
    register: async (userData) => {
        const response = await axiosInstance.post(`${AUTH_BASE}/register/`, userData);
        return response.data;
    },

    // Login user
    login: async (credentials) => {
        const response = await axiosInstance.post(`${AUTH_BASE}/login/`, credentials);
        if (response.data.access_token) {
            localStorage.setItem('access_token', response.data.access_token);
        }
        return response.data;
    },

    // Get current user details
    getCurrentUser: async () => {
        const response = await axiosInstance.get(`${AUTH_BASE}/me/`);
        return response.data;
    },

    // Validate Gemini API key
    validateGeminiKey: async (geminiApiKey) => {
        const response = await axiosInstance.post(`${AUTH_BASE}/validate-gemini-key/`, {
            gemini_api_key: geminiApiKey
        });
        return response.data;
    },

    // Update API key
    updateApiKey: async (geminiApiKey) => {
        const response = await axiosInstance.put(`${AUTH_BASE}/update-api-key/`, {
            gemini_api_key: geminiApiKey
        });
        return response.data;
    },

    // Logout
    logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
    }
};