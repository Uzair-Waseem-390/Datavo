import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import ApiKeyValidator from './components/ApiKeyValidator';
import PasswordStrength from './components/PasswordStrength';
import { validators } from '../../utils/validators';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        password: '',
        gemini_api_key: ''
    });

    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState('');
    const [isApiKeyValid, setIsApiKeyValid] = useState(false);

    const validateForm = () => {
        const newErrors = {};

        // Full name validation
        const nameValidation = validators.fullName(formData.full_name);
        if (!nameValidation.isValid) {
            newErrors.full_name = nameValidation.message;
        }

        // Email validation
        if (!validators.email(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        // Password validation
        const passwordValidation = validators.password(formData.password);
        if (!passwordValidation.isValid) {
            newErrors.password = passwordValidation.message;
        }

        // API key validation
        const apiKeyValidation = validators.geminiApiKey(formData.gemini_api_key);
        if (!apiKeyValidation.isValid) {
            newErrors.gemini_api_key = apiKeyValidation.message;
        } else if (!isApiKeyValid) {
            newErrors.gemini_api_key = 'Please validate your API key first';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
        // Reset API key validation status when key changes
        if (name === 'gemini_api_key') {
            setIsApiKeyValid(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            const result = await register(formData);
            if (result.success) {
                navigate('/dashboard');
            } else {
                setApiError(result.error);
            }
        } catch (error) {
            setApiError('An unexpected error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout 
            title="Create your account" 
            subtitle="Start building database schemas with AI"
        >
            {apiError && (
                <div className="mb-6">
                    <Alert type="error" message={apiError} />
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Full Name */}
                <Input
                    label="Full Name"
                    name="full_name"
                    type="text"
                    placeholder="John Doe"
                    value={formData.full_name}
                    onChange={handleChange}
                    error={errors.full_name}
                    required
                />

                {/* Email */}
                <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    error={errors.email}
                    required
                />

                {/* Password */}
                <div>
                    <Input
                        label="Password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={handleChange}
                        error={errors.password}
                        required
                    />
                    <PasswordStrength password={formData.password} />
                </div>

                {/* Gemini API Key */}
                <div>
                    <Input
                        label="Gemini API Key"
                        name="gemini_api_key"
                        type="password"
                        placeholder="Enter your Gemini API key"
                        value={formData.gemini_api_key}
                        onChange={handleChange}
                        error={errors.gemini_api_key}
                        required
                    />
                    <ApiKeyValidator 
                        apiKey={formData.gemini_api_key}
                        onValidationResult={setIsApiKeyValid}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                        Your API key will be encrypted and stored securely
                    </p>
                </div>

                {/* Submit Button */}
                <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={isLoading}
                    disabled={isLoading}
                    className="w-full"
                >
                    Create Account
                </Button>

                {/* Login Link */}
                <p className="text-center text-sm text-gray-600">
                    Already have an account?{' '}
                    <Link 
                        to="/login" 
                        className="font-medium text-blue-600 hover:text-blue-500"
                    >
                        Sign in
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
};

export default Register;