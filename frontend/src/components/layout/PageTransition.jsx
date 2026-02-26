import React from 'react';

const PageTransition = ({ children }) => {
    return (
        <>
            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(10px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .page-enter {
                    animation: fadeInUp 0.22s ease-out both;
                }
            `}</style>
            <div className="page-enter">
                {children}
            </div>
        </>
    );
};

export default PageTransition;


// import React from 'react';

// const PageTransition = ({ children }) => {
//     return (
//         <div className="animate-fadeInUp">
//             {children}
//         </div>
//     );
// };

// export default PageTransition;