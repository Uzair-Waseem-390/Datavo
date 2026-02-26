import React from 'react';

const Alert = ({
    type = 'info',
    message,
    onClose,
    className = ''
}) => {
    const config = {
        success: {
            wrapper: 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]',
            icon: (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <circle cx="7" cy="7" r="6" stroke="#16A34A" strokeWidth="1.3"/>
                    <path d="M4.5 7L6.2 8.7L9.5 5.5" stroke="#16A34A" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
            ),
        },
        error: {
            wrapper: 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]',
            icon: (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <circle cx="7" cy="7" r="6" stroke="#DC2626" strokeWidth="1.3"/>
                    <path d="M7 4.5V7.5M7 9.5h.01" stroke="#DC2626" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
            ),
        },
        warning: {
            wrapper: 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]',
            icon: (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 1.5L12.5 11.5H1.5L7 1.5Z" stroke="#D97706" strokeWidth="1.3" strokeLinejoin="round"/>
                    <path d="M7 5.5V8M7 9.5h.01" stroke="#D97706" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
            ),
        },
        info: {
            wrapper: 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]',
            icon: (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <circle cx="7" cy="7" r="6" stroke="#2563EB" strokeWidth="1.3"/>
                    <path d="M7 6.5V10M7 4.5h.01" stroke="#2563EB" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
            ),
        },
    };

    const current = config[type];

    return (
        <div
            className={`
                ${current.wrapper}
                border rounded-lg px-4 py-3
                flex items-start justify-between gap-3
                ${className}
            `}
            style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
            <div className="flex items-start gap-2.5">
                <span className="mt-[1px] flex-shrink-0">{current.icon}</span>
                <p className="text-[13px] leading-relaxed">{message}</p>
            </div>

            {onClose && (
                <button
                    onClick={onClose}
                    className="flex-shrink-0 opacity-50 hover:opacity-80 transition-opacity mt-[1px]"
                >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                    </svg>
                </button>
            )}
        </div>
    );
};

export default Alert;

// import React from 'react';

// const Alert = ({ 
//     type = 'info', 
//     message, 
//     onClose,
//     className = '' 
// }) => {
//     const types = {
//         success: {
//             bg: 'bg-green-50',
//             border: 'border-green-200',
//             text: 'text-green-800',
//             icon: '✓',
//         },
//         error: {
//             bg: 'bg-red-50',
//             border: 'border-red-200',
//             text: 'text-red-800',
//             icon: '✕',
//         },
//         warning: {
//             bg: 'bg-yellow-50',
//             border: 'border-yellow-200',
//             text: 'text-yellow-800',
//             icon: '⚠',
//         },
//         info: {
//             bg: 'bg-blue-50',
//             border: 'border-blue-200',
//             text: 'text-blue-800',
//             icon: 'ℹ',
//         },
//     };
    
//     const currentType = types[type];
    
//     return (
//         <div className={`
//             ${currentType.bg} 
//             ${currentType.border} 
//             border 
//             rounded-lg 
//             p-4 
//             flex 
//             items-start 
//             justify-between
//             ${className}
//         `}>
//             <div className="flex items-start space-x-3">
//                 <span className={currentType.text}>{currentType.icon}</span>
//                 <p className={`text-sm ${currentType.text}`}>{message}</p>
//             </div>
//             {onClose && (
//                 <button 
//                     onClick={onClose}
//                     className={`${currentType.text} hover:opacity-75`}
//                 >
//                     ×
//                 </button>
//             )}
//         </div>
//     );
// };

// export default Alert;