import { useState, useEffect, useCallback } from 'react';
import { elicitationService } from '../../../../services/elicitationService';
import { chatService } from '../../../../services/chatService';

export const useElicitation = (projectId) => {
    const [messages, setMessages] = useState([]);
    const [structuredState, setStructuredState] = useState(null);
    const [openQuestions, setOpenQuestions] = useState([]);
    const [isComplete, setIsComplete] = useState(false);
    const [isThinking, setIsThinking] = useState(false);
    const [quota, setQuota] = useState({ used: 0, remaining: 0, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load initial data
    useEffect(() => {
        loadInitialData();
    }, [projectId]);

    const loadInitialData = async () => {
        setLoading(true);
        try {
            // Load chat history
            const chatHistory = await chatService.getChatHistory(projectId);
            setMessages(chatHistory.messages);

            // Load elicitation status
            const status = await elicitationService.getStatus(projectId);
            setStructuredState(status.structured_state);
            setOpenQuestions(status.open_questions);
            setIsComplete(status.is_complete);

            // Check quota
            const quotaData = await elicitationService.checkQuota();
            setQuota({
                used: quotaData.used_today,
                remaining: quotaData.remaining,
                total: quotaData.daily_quota
            });

            // If no messages, start elicitation to get greeting
            if (chatHistory.messages.length === 0) {
                const greeting = await elicitationService.startElicitation(projectId);
                
                // Add greeting to messages
                const greetingMessage = {
                    content: greeting.message,
                    sender: 'assistant',
                    created_at: new Date().toISOString()
                };
                setMessages([greetingMessage]);
                setQuota(prev => ({
                    ...prev,
                    remaining: greeting.daily_quota_remaining
                }));
            }
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to load elicitation data');
        } finally {
            setLoading(false);
        }
    };

    const sendMessage = useCallback(async (content) => {
        // Add user message immediately
        const userMessage = {
            content,
            sender: 'user',
            created_at: new Date().toISOString()
        };
        
        setMessages(prev => [...prev, userMessage]);
        setIsThinking(true);
        setError(null);

        try {
            const result = await elicitationService.sendMessage(projectId, content);
            
            // Add AI response
            const aiMessage = {
                content: result.message,
                sender: 'assistant',
                created_at: new Date().toISOString(),
                is_question: result.open_questions?.length > 0
            };
            
            setMessages(prev => [...prev, aiMessage]);
            
            // Update state
            setStructuredState(result.structured_state);
            setOpenQuestions(result.open_questions || []);
            setIsComplete(result.is_complete);
            
            // Update quota
            setQuota(prev => ({
                ...prev,
                remaining: prev.remaining - 1
            }));

            return result;
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to send message');
            throw err;
        } finally {
            setIsThinking(false);
        }
    }, [projectId]);

    const refreshStatus = async () => {
        try {
            const status = await elicitationService.getStatus(projectId);
            setStructuredState(status.structured_state);
            setOpenQuestions(status.open_questions);
            setIsComplete(status.is_complete);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to refresh status');
        }
    };

    return {
        messages,
        structuredState,
        openQuestions,
        isComplete,
        isThinking,
        quota,
        loading,
        error,
        sendMessage,
        refreshStatus
    };
};