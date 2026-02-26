import React from 'react';

const Card = ({
    children,
    className = '',
    padding = 'md',
    hover = false,
    onClick,
}) => {
    const paddings = {
        none: 'p-0',
        sm:   'p-4',
        md:   'p-6',
        lg:   'p-8',
    };

    return (
        <div
            onClick={onClick}
            className={[
                'bg-white rounded-xl border border-stone-200',
                'shadow-sm',
                paddings[padding],
                hover
                    ? 'hover:shadow-md hover:border-stone-300 transition-all duration-200 cursor-pointer'
                    : '',
                className,
            ].join(' ')}
        >
            {children}
        </div>
    );
};

export default Card;



// import React from 'react';

// const Card = ({ 
//     children, 
//     className = '', 
//     padding = 'md',
//     hover = false,
//     onClick 
// }) => {
//     const paddings = {
//         none: 'p-0',
//         sm: 'p-4',
//         md: 'p-6',
//         lg: 'p-8',
//     };
    
//     return (
//         <div 
//             className={`
//                 bg-white rounded-xl border border-gray-100 shadow-sm
//                 ${paddings[padding]}
//                 ${hover ? 'hover:shadow-md transition-shadow duration-200 cursor-pointer' : ''}
//                 ${className}
//             `}
//             onClick={onClick}
//         >
//             {children}
//         </div>
//     );
// };

// export default Card;