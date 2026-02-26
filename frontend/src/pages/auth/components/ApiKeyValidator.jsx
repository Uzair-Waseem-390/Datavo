import React, { useState } from 'react';
import { authService } from '../../../services/authService';
import Spinner from '../../../components/common/Spinner';
import { ShieldCheck, ShieldX } from 'lucide-react';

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
                message: result.valid ? 'API key verified successfully' : 'Invalid API key — please check and retry',
            });
            onValidationResult?.(result.valid);
        } catch (error) {
            setValidationStatus({
                isValid: false,
                message: 'Validation failed — check your API key',
            });
            onValidationResult?.(false);
        } finally {
            setIsValidating(false);
        }
    };

    return (
        <div className="mt-2.5" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            <button
                type="button"
                onClick={validateKey}
                disabled={isValidating || !apiKey}
                className={`
                    inline-flex items-center gap-1.5 text-[12px] font-medium transition-all duration-150
                    ${!apiKey
                        ? 'text-[#C0BDB8] cursor-not-allowed'
                        : 'text-[#3B82F6] hover:text-[#2563EB] cursor-pointer'
                    }
                `}
            >
                {isValidating ? (
                    <>
                        <Spinner size="sm" className="text-[#3B82F6]" />
                        <span>Validating API Key...</span>
                    </>
                ) : (
                    <>
                        <ShieldCheck size={13} strokeWidth={2} />
                        <span>Validate API Key</span>
                    </>
                )}
            </button>

            {validationStatus && (
                <div className={`
                    mt-2 flex items-center gap-1.5 text-[12px] font-medium
                    ${validationStatus.isValid ? 'text-[#16A34A]' : 'text-[#DC2626]'}
                `}>
                    {validationStatus.isValid
                        ? <ShieldCheck size={13} strokeWidth={2} />
                        : <ShieldX size={13} strokeWidth={2} />
                    }
                    {validationStatus.message}
                </div>
            )}
        </div>
    );
};

export default ApiKeyValidator;


// import React, { useState } from 'react';
// import { authService } from '../../../services/authService';
// import Spinner from '../../../components/common/Spinner';

// const ApiKeyValidator = ({ apiKey, onValidationResult }) => {
//     const [isValidating, setIsValidating] = useState(false);
//     const [validationStatus, setValidationStatus] = useState(null);

//     const validateKey = async () => {
//         if (!apiKey) return;
        
//         setIsValidating(true);
//         setValidationStatus(null);
        
//         try {
//             const result = await authService.validateGeminiKey(apiKey);
//             setValidationStatus({
//                 isValid: result.valid,
//                 message: result.valid ? '✓ API key is valid' : '✗ Invalid API key'
//             });
//             onValidationResult?.(result.valid);
//         } catch (error) {
//             setValidationStatus({
//                 isValid: false,
//                 message: '✗ Validation failed. Please check your API key.'
//             });
//             onValidationResult?.(false);
//         } finally {
//             setIsValidating(false);
//         }
//     };

//     return (
//         <div className="mt-2">
//             <button
//                 type="button"
//                 onClick={validateKey}
//                 disabled={isValidating || !apiKey}
//                 className="text-sm text-blue-600 hover:text-blue-700 font-medium disabled:text-gray-400 disabled:cursor-not-allowed"
//             >
//                 {isValidating ? (
//                     <span className="flex items-center">
//                         <Spinner size="sm" />
//                         <span className="ml-2">Validating...</span>
//                     </span>
//                 ) : (
//                     'Validate API Key'
//                 )}
//             </button>
            
//             {validationStatus && (
//                 <p className={`text-sm mt-2 ${validationStatus.isValid ? 'text-green-600' : 'text-red-600'}`}>
//                     {validationStatus.message}
//                 </p>
//             )}
//         </div>
//     );
// };

// export default ApiKeyValidator;