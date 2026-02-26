import { useState } from 'react';
import axiosInstance from '../services/axiosInstance';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

export const useChat = (projectId) => {
    const [messages, setMessages] = useState([]);
    const [isThinking, setIsThinking] = useState(false);
    const [error, setError] = useState(null);

    const sendMessage = async (content) => {
        // Add user message immediately
        const userMessage = {
            content,
            isUser: true,
            timestamp: new Date().toISOString()
        };
        
        setMessages(prev => [...prev, userMessage]);
        setIsThinking(true);
        setError(null);

        try {
            const response = await axiosInstance.post(
                API_ENDPOINTS.SEND_MESSAGE(projectId),
                { message: content }
            );

            // Simulate streaming effect
            const aiResponse = {
                content: response.data.message,
                isUser: false,
                timestamp: new Date().toISOString()
            };

            // Add AI response with animation delay
            setTimeout(() => {
                setMessages(prev => [...prev, aiResponse]);
                setIsThinking(false);
            }, 500);

        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to send message');
            setIsThinking(false);
        }
    };

    return {
        messages,
        isThinking,
        error,
        sendMessage
    };
};