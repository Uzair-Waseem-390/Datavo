import React from 'react';

const PasswordStrength = ({ password }) => {
    const getStrength = () => {
        if (!password) return 0;
        
        let strength = 0;
        if (password.length >= 8) strength += 25;
        if (password.match(/[a-z]/)) strength += 25;
        if (password.match(/[A-Z]/)) strength += 25;
        if (password.match(/[0-9]/)) strength += 25;
        if (password.match(/[^a-zA-Z0-9]/)) strength += 25;
        
        return Math.min(100, strength);
    };

    const strength = getStrength();
    
    const getColor = () => {
        if (strength < 50) return 'bg-red-500';
        if (strength < 75) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    const getMessage = () => {
        if (!password) return '';
        if (strength < 50) return 'Weak password';
        if (strength < 75) return 'Moderate password';
        return 'Strong password';
    };

    if (!password) return null;

    return (
        <div className="mt-2">
            <div className="flex items-center space-x-2">
                <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                        className={`h-full ${getColor()} transition-all duration-300`}
                        style={{ width: `${strength}%` }}
                    />
                </div>
                <span className="text-xs text-gray-500">{getMessage()}</span>
            </div>
        </div>
    );
};

export default PasswordStrength;