import React from 'react';

const PageTransition = ({ children }) => {
    return (
        <div className="animate-fadeInUp">
            {children}
        </div>
    );
};

export default PageTransition;