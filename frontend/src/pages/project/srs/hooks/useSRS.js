import { useState, useEffect, useCallback } from 'react';
import { srsService } from '../../../../services/srsService';
import { SRS_SECTIONS } from '../../../../constants/srsSections';

export const useSRS = (projectId) => {
    const [sections, setSections] = useState([]);
    const [versions, setVersions] = useState([]);
    const [currentVersion, setCurrentVersion] = useState(null);
    const [progress, setProgress] = useState({
        totalSections: SRS_SECTIONS.length,
        generatedSections: [],
        remainingSections: SRS_SECTIONS.map(s => s.name),
        isComplete: false
    });
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatingSection, setGeneratingSection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [quota, setQuota] = useState({ used: 0, remaining: 0, total: 0 });

    // Load initial data
    useEffect(() => {
        loadSRSData();
        loadVersionHistory();
        checkQuota();
    }, [projectId]);

    const loadSRSData = async () => {
        setLoading(true);
        try {
            // Get status first
            const status = await srsService.getStatus(projectId);
            setProgress({
                totalSections: status.total_sections,
                generatedSections: status.generated_sections,
                remainingSections: status.remaining_sections,
                isComplete: status.is_complete
            });
            setCurrentVersion(status.current_version);

            // Load sections
            const sectionsData = await srsService.getAllSections(projectId);
            setSections(sectionsData);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to load SRS data');
        } finally {
            setLoading(false);
        }
    };

    const loadVersionHistory = async () => {
        try {
            const history = await srsService.getVersionHistory(projectId);
            setVersions(history.versions || []);
        } catch (err) {
            console.error('Failed to load version history:', err);
        }
    };

    const checkQuota = async () => {
        try {
            // You might have a quota endpoint
            // const quotaData = await elicitationService.checkQuota();
            // setQuota(quotaData);
        } catch (err) {
            console.error('Failed to check quota:', err);
        }
    };

    const generateAllSections = useCallback(async () => {
        setIsGenerating(true);
        setError(null);

        try {
            const generatedSections = await srsService.generateAllSections(projectId);
            setSections(generatedSections);
            
            // Update progress
            const status = await srsService.getStatus(projectId);
            setProgress({
                totalSections: status.total_sections,
                generatedSections: status.generated_sections,
                remainingSections: status.remaining_sections,
                isComplete: status.is_complete
            });
            setCurrentVersion(status.current_version);

            return generatedSections;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to generate sections');
            throw err;
        } finally {
            setIsGenerating(false);
        }
    }, [projectId]);

    const generateSection = useCallback(async (sectionName) => {
        setGeneratingSection(sectionName);
        setError(null);

        try {
            const section = await srsService.generateSection(projectId, sectionName);
            
            // Update sections list
            setSections(prev => {
                const index = prev.findIndex(s => s.section_name === sectionName);
                if (index >= 0) {
                    const updated = [...prev];
                    updated[index] = section;
                    return updated;
                } else {
                    return [...prev, section];
                }
            });

            // Update progress
            const status = await srsService.getStatus(projectId);
            setProgress({
                totalSections: status.total_sections,
                generatedSections: status.generated_sections,
                remainingSections: status.remaining_sections,
                isComplete: status.is_complete
            });

            return section;
        } catch (err) {
            setError(err.response?.data?.detail || `Failed to generate ${sectionName}`);
            throw err;
        } finally {
            setGeneratingSection(null);
        }
    }, [projectId]);

    const reviseSection = useCallback(async (sectionName, changeRequest) => {
        setGeneratingSection(sectionName);
        setError(null);

        try {
            const updatedSection = await srsService.reviseSection(projectId, sectionName, changeRequest);
            
            // Update sections list
            setSections(prev => {
                const index = prev.findIndex(s => s.section_name === sectionName);
                if (index >= 0) {
                    const updated = [...prev];
                    updated[index] = updatedSection;
                    return updated;
                }
                return prev;
            });

            // Reload version history (new version created)
            await loadVersionHistory();

            return updatedSection;
        } catch (err) {
            setError(err.response?.data?.detail || `Failed to revise ${sectionName}`);
            throw err;
        } finally {
            setGeneratingSection(null);
        }
    }, [projectId]);

    const approveSRS = useCallback(async () => {
        setError(null);

        try {
            const result = await srsService.approveSRS(projectId);
            return result;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to approve SRS');
            throw err;
        }
    }, [projectId]);

    const rollbackToVersion = useCallback(async (versionId) => {
        setError(null);

        try {
            const newVersion = await srsService.rollbackToVersion(projectId, versionId);
            
            // Reload sections and versions
            await loadSRSData();
            await loadVersionHistory();
            
            return newVersion;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to rollback');
            throw err;
        }
    }, [projectId]);

    const loadVersion = useCallback(async (versionId) => {
        try {
            const version = await srsService.getVersion(projectId, versionId);
            return version;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to load version');
            throw err;
        }
    }, [projectId]);

    return {
        sections,
        versions,
        currentVersion,
        progress,
        isGenerating,
        generatingSection,
        loading,
        error,
        quota,
        generateAllSections,
        generateSection,
        reviseSection,
        approveSRS,
        rollbackToVersion,
        loadVersion,
        refreshSRS: loadSRSData
    };
};