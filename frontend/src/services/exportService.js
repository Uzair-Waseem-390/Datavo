import axiosInstance from './axiosInstance';

export const exportService = {
    // Get available export formats
    getFormats: async (projectId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/export/formats`);
        return response.data;
    },

    // Export SQL (generates and saves file)
    exportSQL: async (projectId, options) => {
        const response = await axiosInstance.post(`/projects/${projectId}/export/sql`, options);
        return response.data;
    },

    // Preview SQL (no file saved)
    previewSQL: async (projectId, params) => {
        const response = await axiosInstance.get(`/projects/${projectId}/export/sql`, {
            params: params
        });
        return response.data;
    },

    // Download exported file
    downloadFile: async (downloadUrl) => {
        // downloadUrl is relative, e.g., "/projects/5/export/download/filename.sql"
        const response = await axiosInstance.get(downloadUrl, {
            responseType: 'blob'
        });
        return response;
    },

    // Get export history
    getHistory: async (projectId, limit = 10) => {
        const response = await axiosInstance.get(`/projects/${projectId}/export/history`, {
            params: { limit }
        });
        return response.data;
    },

    // Delete export
    deleteExport: async (projectId, exportId) => {
        const response = await axiosInstance.delete(`/projects/${projectId}/export/history/${exportId}`);
        return response.data;
    },

    // Clear all exports
    clearHistory: async (projectId) => {
        const response = await axiosInstance.post(`/projects/${projectId}/export/clear-history`);
        return response.data;
    }
};