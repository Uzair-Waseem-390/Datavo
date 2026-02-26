import React, { useState } from 'react';
import { authService } from '../../../services/authService';
import Spinner from '../../../components/common/Spinner';

const ApiKeyValidator = ({ apiKey, onValidationResult }) => {
    const [isValidating, setIsValidating] = useState(false);
    const [validationStatus, setValidationStatus] = useState(null);

    const validateKey = async () => {
        if (!apiKey) return;
        
        setIsValidating(true);
        setValidationStatus(null);
        
        try {
            const result = await authService.validateGeminiKey(apiKey);
            setValidationStatus({
                isValid: result.valid,
                message: result.valid ? '✓ API key is valid' : '✗ Invalid API key'
            });
            onValidationResult?.(result.valid);
        } catch (error) {
            setValidationStatus({
                isValid: false,
                message: '✗ Validation failed. Please check your API key.'
            });
            onValidationResult?.(false);
        } finally {
            setIsValidating(false);
        }
    };

    return (
        <div className="mt-2">
            <button
                type="button"
                onClick={validateKey}
                disabled={isValidating || !apiKey}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium disabled:text-gray-400 disabled:cursor-not-allowed"
            >
                {isValidating ? (
                    <span className="flex items-center">
                        <Spinner size="sm" />
                        <span className="ml-2">Validating...</span>
                    </span>
                ) : (
                    'Validate API Key'
                )}
            </button>
            
            {validationStatus && (
                <p className={`text-sm mt-2 ${validationStatus.isValid ? 'text-green-600' : 'text-red-600'}`}>
                    {validationStatus.message}
                </p>
            )}
        </div>
    );
};

export default ApiKeyValidator;