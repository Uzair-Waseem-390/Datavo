import axiosInstance from './axiosInstance';

export const schemaService = {
    // ===== Table Planning =====
    
    // Generate table list using AI
    generateTablePlan: async (projectId) => {
        const response = await axiosInstance.post(`/projects/${projectId}/schema/plan/generate`);
        return response.data;
    },

    // Save table plan
    saveTablePlan: async (projectId, tables) => {
        const response = await axiosInstance.post(`/projects/${projectId}/schema/plan/save`, {
            tables: tables
        });
        return response.data;
    },

    // Get current table plan
    getTablePlan: async (projectId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/schema/plan`);
        return response.data;
    },

    // Add table to plan
    addTable: async (projectId, name, description) => {
        const response = await axiosInstance.post(`/projects/${projectId}/schema/plan/tables/add`, {
            name: name,
            description: description
        });
        return response.data;
    },

    // Remove table from plan
    removeTable: async (projectId, tableName) => {
        const response = await axiosInstance.delete(`/projects/${projectId}/schema/plan/tables/${tableName}`);
        return response.data;
    },

    // Rename table
    renameTable: async (projectId, oldName, newName) => {
        const response = await axiosInstance.put(`/projects/${projectId}/schema/plan/tables/${oldName}/rename/${newName}`);
        return response.data;
    },

    // Approve table plan
    approveTablePlan: async (projectId) => {
        const response = await axiosInstance.post(`/projects/${projectId}/schema/plan/approve`);
        return response.data;
    },

    // ===== Schema Generation =====
    
    // Get schema progress
    getSchemaProgress: async (projectId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/schema/progress`);
        return response.data;
    },

    // Generate all table schemas
    generateAllSchemas: async (projectId) => {
        const response = await axiosInstance.post(`/projects/${projectId}/schema/tables/generate-all`);
        return response.data;
    },

    // Generate single table schema
    generateTableSchema: async (projectId, tableName) => {
        const response = await axiosInstance.post(`/projects/${projectId}/schema/tables/${tableName}/generate`);
        return response.data;
    },

    // Get all table schemas
    getAllTableSchemas: async (projectId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/schema/tables`);
        return response.data;
    },

    // Get single table schema
    getTableSchema: async (projectId, tableName) => {
        const response = await axiosInstance.get(`/projects/${projectId}/schema/tables/${tableName}`);
        return response.data;
    },

    // Revise table schema
    reviseTableSchema: async (projectId, tableName, changeRequest) => {
        const response = await axiosInstance.put(`/projects/${projectId}/schema/tables/${tableName}/revise`, {
            change_request: changeRequest
        });
        return response.data;
    },

    // Approve schema
    approveSchema: async (projectId) => {
        const response = await axiosInstance.post(`/projects/${projectId}/schema/approve`);
        return response.data;
    },

    // Assemble full schema with SQL
    assembleSchema: async (projectId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/schema/assemble`);
        return response.data;
    },

    // ===== Version Control =====
    
    // Get version history
    getVersionHistory: async (projectId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/schema/versions`);
        return response.data;
    },

    // Get specific version
    getVersion: async (projectId, versionId) => {
        const response = await axiosInstance.get(`/projects/${projectId}/schema/versions/${versionId}`);
        return response.data;
    },

    // Rollback to version
    rollbackToVersion: async (projectId, versionId) => {
        const response = await axiosInstance.post(`/projects/${projectId}/schema/versions/rollback/${versionId}`);
        return response.data;
    }
};