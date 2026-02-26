import { useState, useEffect, useCallback } from 'react';
import { exportService } from '../../../../services/exportService';

export const useExport = (projectId) => {
    const [formats, setFormats] = useState([]);
    const [history, setHistory] = useState([]);
    const [currentExport, setCurrentExport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Load formats and history on mount
    useEffect(() => {
        loadFormats();
        loadHistory();
    }, [projectId]);

    const loadFormats = async () => {
        try {
            const data = await exportService.getFormats(projectId);
            setFormats(data);
        } catch (err) {
            console.error('Failed to load formats:', err);
        }
    };

    const loadHistory = async () => {
        try {
            const data = await exportService.getHistory(projectId);
            setHistory(data);
        } catch (err) {
            console.error('Failed to load history:', err);
        }
    };

    // Export SQL
    const exportSQL = useCallback(async (options) => {
        setLoading(true);
        setError(null);
        
        try {
            const result = await exportService.exportSQL(projectId, options);
            setCurrentExport(result);
            setSuccess(`SQL exported successfully for ${options.dialect}!`);
            
            // Refresh history
            await loadHistory();
            
            return result;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to export SQL');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    // Preview SQL
    const previewSQL = useCallback(async (params) => {
        setLoading(true);
        setError(null);
        
        try {
            const result = await exportService.previewSQL(projectId, params);
            setCurrentExport(result);
            return result;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to preview SQL');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    // Download file
    const downloadFile = useCallback(async (downloadUrl, filename) => {
        try {
            const response = await exportService.downloadFile(downloadUrl);
            
            // Create blob download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename || 'schema.sql');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            
            setSuccess('File downloaded successfully!');
        } catch (err) {
            setError('Failed to download file');
            throw err;
        }
    }, []);

    // Delete export
    const deleteExport = useCallback(async (exportId) => {
        try {
            await exportService.deleteExport(projectId, exportId);
            await loadHistory();
            setSuccess('Export deleted successfully!');
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to delete export');
            throw err;
        }
    }, [projectId]);

    // Clear all exports
    const clearHistory = useCallback(async () => {
        try {
            await exportService.clearHistory(projectId);
            await loadHistory();
            setSuccess('All exports cleared successfully!');
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to clear exports');
            throw err;
        }
    }, [projectId]);

    // Clear messages
    const clearMessages = useCallback(() => {
        setError(null);
        setSuccess(null);
    }, []);

    return {
        formats,
        history,
        currentExport,
        loading,
        error,
        success,
        exportSQL,
        previewSQL,
        downloadFile,
        deleteExport,
        clearHistory,
        clearMessages,
        refreshHistory: loadHistory
    };
};