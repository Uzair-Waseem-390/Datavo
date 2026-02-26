import { useState, useEffect, useCallback } from 'react';
import { schemaService } from '../../../../services/schemaService';

export const useSchema = (projectId) => {
    // Table Plan State
    const [tablePlan, setTablePlan] = useState({
        plan_id: null,
        version_number: 1,
        tables: [],
        is_active: true
    });
    
    // Schema Generation State
    const [schemas, setSchemas] = useState([]);
    const [progress, setProgress] = useState({
        total_tables: 0,
        generated_tables: [],
        pending_tables: [],
        is_complete: false
    });
    const [versions, setVersions] = useState([]);
    
    // UI State
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [generatingTable, setGeneratingTable] = useState(null);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Load initial data
    useEffect(() => {
        loadTablePlan();
        loadSchemaProgress();
        loadVersionHistory();
    }, [projectId]);

    const loadTablePlan = async () => {
        try {
            const plan = await schemaService.getTablePlan(projectId);
            setTablePlan(plan);
        } catch (err) {
            // If no plan exists yet, that's fine - we'll create one
            if (err.response?.status !== 404) {
                setError(err.response?.data?.detail || 'Failed to load table plan');
            }
        } finally {
            setLoading(false);
        }
    };

    const loadSchemaProgress = async () => {
        try {
            const prog = await schemaService.getSchemaProgress(projectId);
            setProgress(prog);
            
            // Load schemas if any are generated
            if (prog.generated_tables.length > 0) {
                const schemasData = await schemaService.getAllTableSchemas(projectId);
                setSchemas(schemasData);
            }
        } catch (err) {
            console.error('Failed to load schema progress:', err);
        }
    };

    const loadVersionHistory = async () => {
        try {
            const history = await schemaService.getVersionHistory(projectId);
            setVersions(history.versions || []);
        } catch (err) {
            console.error('Failed to load version history:', err);
        }
    };

    // Generate table plan using AI
    const generateTablePlan = useCallback(async () => {
        setGenerating(true);
        setError(null);
        
        try {
            const tables = await schemaService.generateTablePlan(projectId);
            
            // Save the generated plan
            const savedPlan = await schemaService.saveTablePlan(projectId, tables);
            setTablePlan(savedPlan);
            
            setSuccess('Table plan generated successfully!');
            setTimeout(() => setSuccess(null), 3000);
            
            return savedPlan;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to generate table plan');
            throw err;
        } finally {
            setGenerating(false);
        }
    }, [projectId]);

    // Save current table plan
    const saveTablePlan = useCallback(async (tables) => {
        setGenerating(true);
        setError(null);
        
        try {
            const savedPlan = await schemaService.saveTablePlan(projectId, tables);
            setTablePlan(savedPlan);
            
            setSuccess('Table plan saved successfully!');
            setTimeout(() => setSuccess(null), 3000);
            
            return savedPlan;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to save table plan');
            throw err;
        } finally {
            setGenerating(false);
        }
    }, [projectId]);

    // Add table to plan
    const addTable = useCallback(async (name, description) => {
        setError(null);
        
        try {
            const updatedPlan = await schemaService.addTable(projectId, name, description);
            setTablePlan(updatedPlan);
            
            setSuccess(`Table '${name}' added successfully!`);
            setTimeout(() => setSuccess(null), 3000);
            
            return updatedPlan;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to add table');
            throw err;
        }
    }, [projectId]);

    // Remove table from plan
    const removeTable = useCallback(async (tableName) => {
        setError(null);
        
        try {
            const updatedPlan = await schemaService.removeTable(projectId, tableName);
            setTablePlan(updatedPlan);
            
            // Also remove from schemas if present
            setSchemas(prev => prev.filter(s => s.table_name !== tableName));
            
            setSuccess(`Table '${tableName}' removed successfully!`);
            setTimeout(() => setSuccess(null), 3000);
            
            return updatedPlan;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to remove table');
            throw err;
        }
    }, [projectId]);

    // Rename table
    const renameTable = useCallback(async (oldName, newName) => {
        setError(null);
        
        try {
            const updatedPlan = await schemaService.renameTable(projectId, oldName, newName);
            setTablePlan(updatedPlan);
            
            // Update in schemas if present
            setSchemas(prev => prev.map(s => 
                s.table_name === oldName 
                    ? { ...s, table_name: newName }
                    : s
            ));
            
            setSuccess(`Table renamed to '${newName}' successfully!`);
            setTimeout(() => setSuccess(null), 3000);
            
            return updatedPlan;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to rename table');
            throw err;
        }
    }, [projectId]);

    // Approve table plan and move to schema generation
    // src/pages/project/schema/hooks/useSchema.js
// Update the approveTablePlan function:

    // Approve table plan and move to schema generation
    const approveTablePlan = useCallback(async () => {
        setGenerating(true);
        setError(null);
        
        try {
            const result = await schemaService.approveTablePlan(projectId);
            
            setSuccess('✅ Table plan approved! Moving to schema generation...');
            
            // Return the result so the component can handle navigation
            return result;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to approve table plan');
            throw err;
        } finally {
            setGenerating(false);
        }
    }, [projectId]);

    // Generate all table schemas
    const generateAllSchemas = useCallback(async () => {
        setGenerating(true);
        setError(null);
        
        try {
            const generatedSchemas = await schemaService.generateAllSchemas(projectId);
            setSchemas(generatedSchemas);
            
            // Update progress
            await loadSchemaProgress();
            
            setSuccess('All table schemas generated successfully!');
            setTimeout(() => setSuccess(null), 3000);
            
            return generatedSchemas;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to generate schemas');
            throw err;
        } finally {
            setGenerating(false);
        }
    }, [projectId]);

    // Generate single table schema
    const generateTableSchema = useCallback(async (tableName) => {
        setGeneratingTable(tableName);
        setError(null);
        
        try {
            const schema = await schemaService.generateTableSchema(projectId, tableName);
            
            // Update schemas list
            setSchemas(prev => {
                const index = prev.findIndex(s => s.table_name === tableName);
                if (index >= 0) {
                    const updated = [...prev];
                    updated[index] = schema;
                    return updated;
                } else {
                    return [...prev, schema];
                }
            });
            
            // Update progress
            await loadSchemaProgress();
            
            setSuccess(`Schema for '${tableName}' generated successfully!`);
            setTimeout(() => setSuccess(null), 3000);
            
            return schema;
        } catch (err) {
            setError(err.response?.data?.detail || `Failed to generate schema for ${tableName}`);
            throw err;
        } finally {
            setGeneratingTable(null);
        }
    }, [projectId]);

    // Revise table schema
    const reviseTableSchema = useCallback(async (tableName, changeRequest) => {
        setGeneratingTable(tableName);
        setError(null);
        
        try {
            const updatedSchema = await schemaService.reviseTableSchema(projectId, tableName, changeRequest);
            
            // Update schemas list
            setSchemas(prev => prev.map(s => 
                s.table_name === tableName ? updatedSchema : s
            ));
            
            // Reload version history (new version created)
            await loadVersionHistory();
            
            setSuccess(`Schema for '${tableName}' revised successfully!`);
            setTimeout(() => setSuccess(null), 3000);
            
            return updatedSchema;
        } catch (err) {
            setError(err.response?.data?.detail || `Failed to revise schema for ${tableName}`);
            throw err;
        } finally {
            setGeneratingTable(null);
        }
    }, [projectId]);

    // Approve final schema
    const approveSchema = useCallback(async () => {
        setGenerating(true);
        setError(null);
        
        try {
            const result = await schemaService.approveSchema(projectId);
            
            setSuccess('Schema approved! Project finalized.');
            setTimeout(() => setSuccess(null), 3000);
            
            return result;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to approve schema');
            throw err;
        } finally {
            setGenerating(false);
        }
    }, [projectId]);

    // Assemble full schema with SQL
    const assembleSchema = useCallback(async () => {
        try {
            const assembly = await schemaService.assembleSchema(projectId);
            return assembly;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to assemble schema');
            throw err;
        }
    }, [projectId]);

    // Version control
    const rollbackToVersion = useCallback(async (versionId) => {
        setGenerating(true);
        setError(null);
        
        try {
            const newVersion = await schemaService.rollbackToVersion(projectId, versionId);
            
            // Reload all data
            await loadTablePlan();
            await loadSchemaProgress();
            await loadVersionHistory();
            
            setSuccess(`Rolled back to version ${newVersion.version_number}`);
            setTimeout(() => setSuccess(null), 3000);
            
            return newVersion;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to rollback');
            throw err;
        } finally {
            setGenerating(false);
        }
    }, [projectId]);

    return {
        // State
        tablePlan,
        schemas,
        progress,
        versions,
        loading,
        generating,
        generatingTable,
        error,
        success,
        
        // Table Plan Actions
        generateTablePlan,
        saveTablePlan,
        addTable,
        removeTable,
        renameTable,
        approveTablePlan,
        
        // Schema Generation Actions
        generateAllSchemas,
        generateTableSchema,
        reviseTableSchema,
        approveSchema,
        assembleSchema,
        
        // Version Control
        rollbackToVersion,
        
        // Refresh
        refresh: loadSchemaProgress
    };
};