import { useState, useEffect } from 'react';
import axiosInstance from '../services/axiosInstance';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

export const useAuth = () => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            setIsAuthenticated(true);
            // You might want to fetch user profile here
        }
        setIsLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const response = await axiosInstance.post(API_ENDPOINTS.LOGIN, {
                email,
                password
            });
            
            const { access_token } = response.data;
            localStorage.setItem('access_token', access_token);
            setIsAuthenticated(true);
            
            return { success: true };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.detail || 'Login failed' 
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        setIsAuthenticated(false);
        setUser(null);
    };

    return {
        user,
        isAuthenticated,
        isLoading,
        login,
        logout
    };
};