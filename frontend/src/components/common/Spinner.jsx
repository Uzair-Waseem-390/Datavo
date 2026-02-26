import React from 'react';

const Spinner = ({ size = 'md', className = '' }) => {
    const sizes = {
        sm: 'w-3.5 h-3.5',
        md: 'w-5 h-5',
        lg: 'w-7 h-7',
    };

    return (
        <svg
            className={`animate-spin ${sizes[size]} ${className}`}
            viewBox="0 0 16 16"
            fill="none"
        >
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.2"/>
            <path d="M8 2A6 6 0 0114 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
    );
};

export default Spinner;

// import React from 'react';

// const Spinner = ({ size = 'md', color = 'blue' }) => {
//     const sizes = {
//         sm: 'w-4 h-4',
//         md: 'w-8 h-8',
//         lg: 'w-12 h-12',
//     };
    
//     const colors = {
//         blue: 'text-blue-600',
//         white: 'text-white',
//         gray: 'text-gray-600',
//     };
    
//     return (
//         <div className="flex justify-center items-center">
//             <svg 
//                 className={`animate-spin ${sizes[size]} ${colors[color]}`} 
//                 xmlns="http://www.w3.org/2000/svg" 
//                 fill="none" 
//                 viewBox="0 0 24 24"
//             >
//                 <circle 
//                     className="opacity-25" 
//                     cx="12" 
//                     cy="12" 
//                     r="10" 
//                     stroke="currentColor" 
//                     strokeWidth="4"
//                 />
//                 <path 
//                     className="opacity-75" 
//                     fill="currentColor" 
//                     d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                 />
//             </svg>
//         </div>
//     );
// };

// export default Spinner;