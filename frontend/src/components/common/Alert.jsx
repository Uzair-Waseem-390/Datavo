import React from 'react';

const Alert = ({ 
    type = 'info', 
    message, 
    onClose,
    className = '' 
}) => {
    const types = {
        success: {
            bg: 'bg-green-50',
            border: 'border-green-200',
            text: 'text-green-800',
            icon: '✓',
        },
        error: {
            bg: 'bg-red-50',
            border: 'border-red-200',
            text: 'text-red-800',
            icon: '✕',
        },
        warning: {
            bg: 'bg-yellow-50',
            border: 'border-yellow-200',
            text: 'text-yellow-800',
            icon: '⚠',
        },
        info: {
            bg: 'bg-blue-50',
            border: 'border-blue-200',
            text: 'text-blue-800',
            icon: 'ℹ',
        },
    };
    
    const currentType = types[type];
    
    return (
        <div className={`
            ${currentType.bg} 
            ${currentType.border} 
            border 
            rounded-lg 
            p-4 
            flex 
            items-start 
            justify-between
            ${className}
        `}>
            <div className="flex items-start space-x-3">
                <span className={currentType.text}>{currentType.icon}</span>
                <p className={`text-sm ${currentType.text}`}>{message}</p>
            </div>
            {onClose && (
                <button 
                    onClick={onClose}
                    className={`${currentType.text} hover:opacity-75`}
                >
                    ×
                </button>
            )}
        </div>
    );
};

export default Alert;