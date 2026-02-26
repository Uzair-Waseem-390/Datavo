export const validators = {
    email: (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    password: (password) => {
        return {
            isValid: password.length >= 3,
            length: password.length >= 3,
            message: 'Password must be at least 3 characters'
        };
    },

    fullName: (name) => {
        return {
            isValid: name.trim().length >= 2,
            message: 'Full name must be at least 2 characters'
        };
    },

    geminiApiKey: (key) => {
        return {
            isValid: key && key.trim().length > 0,
            message: 'Gemini API key is required'
        };
    }
};