import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = ({
    label,
    type = 'text',
    placeholder,
    value,
    onChange,
    error,
    required = false,
    disabled = false,
    className = '',
    name,
    ...props
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

    return (
        <div className="w-full" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            {label && (
                <label className="block text-[13px] font-medium text-[#374151] mb-1.5 tracking-[-0.005em]">
                    {label}
                    {required && <span className="text-[#EF4444] ml-1">*</span>}
                </label>
            )}

            <div className="relative">
                <input
                    type={inputType}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={`
                        w-full h-[42px] px-3.5 text-[14px] text-[#0A0A0A] placeholder-[#C0BDB8]
                        bg-white border rounded-lg outline-none
                        transition-all duration-150
                        ${error
                            ? 'border-[#EF4444] ring-3 ring-[#FEE2E2]'
                            : 'border-[#E5E5E3] hover:border-[#C0BDB8] focus:border-[#0A0A0A] focus:ring-3 focus:ring-[#0A0A0A]/[0.06]'
                        }
                        ${disabled ? 'bg-[#FAFAF9] text-[#9CA3AF] cursor-not-allowed' : ''}
                        ${isPassword ? 'pr-11' : ''}
                        ${className}
                    `}
                    {...props}
                />

                {/* Password toggle */}
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#374151] transition-colors duration-150"
                        tabIndex={-1}
                    >
                        {showPassword
                            ? <EyeOff size={15} strokeWidth={1.8} />
                            : <Eye size={15} strokeWidth={1.8} />
                        }
                    </button>
                )}
            </div>

            {error && (
                <p className="mt-1.5 text-[12px] text-[#EF4444] flex items-center gap-1">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="flex-shrink-0">
                        <circle cx="6" cy="6" r="5" stroke="#EF4444" strokeWidth="1.2"/>
                        <path d="M6 4v2.5M6 8h.01" stroke="#EF4444" strokeWidth="1.2" strokeLinecap="round"/>
                    </svg>
                    {error}
                </p>
            )}
        </div>
    );
};

export default Input;


// import React from 'react';

// const Input = ({
//     label,
//     type = 'text',
//     placeholder,
//     value,
//     onChange,
//     error,
//     required = false,
//     disabled = false,
//     className = '',
//     ...props
// }) => {
//     return (
//         <div className="w-full">
//             {label && (
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                     {label}
//                     {required && <span className="text-red-500 ml-1">*</span>}
//                 </label>
//             )}
//             <input
//                 type={type}
//                 value={value}
//                 onChange={onChange}
//                 placeholder={placeholder}
//                 disabled={disabled}
//                 className={`
//                     w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent 
//                     outline-none transition-all duration-200
//                     ${error ? 'border-red-500' : 'border-gray-200'}
//                     ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
//                     ${className}
//                 `}
//                 {...props}
//             />
//             {error && (
//                 <p className="mt-1 text-sm text-red-600">{error}</p>
//             )}
//         </div>
//     );
// };

// export default Input;