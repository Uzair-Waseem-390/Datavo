import axiosInstance from './axiosInstance';

export const srsService = {
    // Get SRS generation status
    getStatus: async (projectId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/srs/status`);
        return response.data;
    },

    // Generate all sections
    generateAllSections: async (projectId) => {
        const response = await axiosInstance.post(`/projects/${projectId}/srs/generate-all`);
        return response.data;
    },

    // Generate single section
    generateSection: async (projectId, sectionName) => {
        const response = await axiosInstance.post(`/projects/${projectId}/srs/generate-section`, {
            section_name: sectionName
        });
        return response.data;
    },

    // Get all sections (active version)
    getAllSections: async (projectId, versionId = null) => {
        const params = versionId ? { version_id: versionId } : {};
        const response = await axiosInstance.get(`/projects/${projectId}/srs/sections`, { params });
        return response.data;
    },

    // Get specific section
    getSection: async (projectId, sectionName, versionId = null) => {
        const params = versionId ? { version_id: versionId } : {};
        const response = await axiosInstance.get(`/projects/${projectId}/srs/sections/${sectionName}`, { params });
        return response.data;
    },

    // Revise section
    reviseSection: async (projectId, sectionName, changeRequest) => {
        const response = await axiosInstance.post(`/projects/${projectId}/srs/revise`, {
            section_name: sectionName,
            change_request: changeRequest
        });
        return response.data;
    },

    // Approve SRS
    approveSRS: async (projectId) => {
        const response = await axiosInstance.post(`/projects/${projectId}/srs/approve`);
        return response.data;
    },

    // Assemble SRS
    assembleSRS: async (projectId, versionId = null) => {
        const params = versionId ? { version_id: versionId } : {};
        const response = await axiosInstance.get(`/projects/${projectId}/srs/assemble`, { params });
        return response.data;
    },

    // Get version history
    getVersionHistory: async (projectId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/srs/versions`);
        return response.data;
    },

    // Get specific version
    getVersion: async (projectId, versionId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/srs/versions/${versionId}`);
        return response.data;
    },

    // Rollback to version
    rollbackToVersion: async (projectId, versionId) => {
        const response = await axiosInstance.post(`/projects/${projectId}/srs/versions/rollback/${versionId}`);
        return response.data;
    },

    // Restart SRS generation (backend only)
    restartSRS: async (projectId) => {
        const response = await axiosInstance.post(`/projects/${projectId}/srs/restart`);
        return response.data;
    }
};