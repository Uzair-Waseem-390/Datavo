import React from 'react';

const Container = ({ children, size = 'default', className = '' }) => {
    const sizes = {
        sm: 'max-w-2xl',
        default: 'max-w-7xl',
        lg: 'max-w-full px-8',
    };

    return (
        <div className={`mx-auto px-4 sm:px-6 lg:px-8 ${sizes[size]} ${className}`}>
            {children}
        </div>
    );
};

export default Container;


// import React from 'react';

// const Container = ({ children, size = 'default', className = '' }) => {
//     const sizes = {
//         sm: 'max-w-3xl',
//         default: 'max-w-7xl',
//         lg: 'max-w-full px-8',
//     };
    
//     return (
//         <div className={`mx-auto px-4 sm:px-6 lg:px-8 ${sizes[size]} ${className}`}>
//             {children}
//         </div>
//     );
// };

// export default Container;