import React from 'react';

const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    disabled = false,
    onClick,
    className = '',
    type = 'button',
    ...props
}) => {
    const base = `
        inline-flex items-center justify-center font-medium rounded-lg
        transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-offset-2
        select-none tracking-[-0.01em]
    `;

    const variants = {
        primary: `
            bg-[#0A0A0A] text-white border border-[#0A0A0A]
            hover:bg-[#222] active:bg-[#111] active:scale-[0.99]
            focus-visible:ring-[#0A0A0A]
            shadow-[0_1px_2px_rgba(0,0,0,0.16)]
        `,
        secondary: `
            bg-white text-[#374151] border border-[#E5E5E3]
            hover:bg-[#FAFAF9] hover:border-[#C0BDB8] active:bg-[#F3F3F1] active:scale-[0.99]
            focus-visible:ring-[#6B7280]
            shadow-[0_1px_2px_rgba(0,0,0,0.06)]
        `,
        danger: `
            bg-[#EF4444] text-white border border-[#EF4444]
            hover:bg-[#DC2626] active:bg-[#B91C1C] active:scale-[0.99]
            focus-visible:ring-[#EF4444]
            shadow-[0_1px_2px_rgba(0,0,0,0.12)]
        `,
        ghost: `
            bg-transparent text-[#374151] border border-transparent
            hover:bg-[#F3F3F1] active:bg-[#E9E9E7] active:scale-[0.99]
            focus-visible:ring-[#6B7280]
        `,
    };

    const sizes = {
        sm: 'h-8 px-3.5 text-[13px] gap-1.5',
        md: 'h-[38px] px-4 text-[13px] gap-2',
        lg: 'h-[42px] px-5 text-[14px] gap-2',
    };

    const isDisabled = isLoading || disabled;

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={isDisabled}
            className={`
                ${base}
                ${variants[variant]}
                ${sizes[size]}
                ${isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
                ${className}
            `}
            style={{ fontFamily: "'DM Sans', sans-serif" }}
            {...props}
        >
            {isLoading ? (
                <>
                    <svg
                        className="animate-spin"
                        width="14" height="14" viewBox="0 0 14 14" fill="none"
                    >
                        <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.25"/>
                        <path d="M7 1.5A5.5 5.5 0 0112.5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    Processing...
                </>
            ) : children}
        </button>
    );
};

export default Button;

// import React from 'react';

// const Button = ({ 
//     children, 
//     variant = 'primary', 
//     size = 'md', 
//     isLoading = false,
//     disabled = false,
//     onClick,
//     className = '',
//     type = 'button',
//     ...props 
// }) => {
//     const baseClasses = 'font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
    
//     const variants = {
//         primary: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 focus:ring-blue-500',
//         secondary: 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 focus:ring-gray-500',
//         danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
//         ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 focus:ring-gray-500',
//     };
    
//     const sizes = {
//         sm: 'px-4 py-1.5 text-sm',
//         md: 'px-6 py-2.5',
//         lg: 'px-8 py-3 text-lg',
//     };
    
//     return (
//         <button
//             type={type}
//             className={`
//                 ${baseClasses}
//                 ${variants[variant]}
//                 ${sizes[size]}
//                 ${isLoading || disabled ? 'opacity-50 cursor-not-allowed' : ''}
//                 ${className}
//             `}
//             onClick={onClick}
//             disabled={isLoading || disabled}
//             {...props}
//         >
//             {isLoading ? (
//                 <div className="flex items-center justify-center">
//                     <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
//                         <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
//                         <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
//                     </svg>
//                     Processing...
//                 </div>
//             ) : children}
//         </button>
//     );
// };

// export default Button;