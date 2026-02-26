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

    const getConfig = () => {
        if (strength < 50) return { color: 'bg-[#EF4444]', label: 'Weak', textColor: 'text-[#EF4444]', segments: 1 };
        if (strength < 75) return { color: 'bg-[#F59E0B]', label: 'Moderate', textColor: 'text-[#F59E0B]', segments: 2 };
        return { color: 'bg-[#10B981]', label: 'Strong', textColor: 'text-[#10B981]', segments: 3 };
    };

    if (!password) return null;

    const config = getConfig();

    return (
        <div className="mt-2.5" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            {/* Segment bars */}
            <div className="flex gap-1 mb-1.5">
                {[1, 2, 3].map((seg) => (
                    <div
                        key={seg}
                        className={`
                            h-[3px] flex-1 rounded-full transition-all duration-300
                            ${config.segments >= seg ? config.color : 'bg-[#E5E5E3]'}
                        `}
                    />
                ))}
            </div>

            <div className="flex items-center justify-between">
                <p className={`text-[11px] font-medium ${config.textColor}`}>
                    {config.label} password
                </p>
                {strength < 75 && (
                    <p className="text-[11px] text-[#9CA3AF]">
                        Add {strength < 50 ? 'uppercase, numbers & symbols' : 'a symbol or number'}
                    </p>
                )}
            </div>
        </div>
    );
};

export default PasswordStrength;

// import React from 'react';

// const PasswordStrength = ({ password }) => {
//     const getStrength = () => {
//         if (!password) return 0;
        
//         let strength = 0;
//         if (password.length >= 8) strength += 25;
//         if (password.match(/[a-z]/)) strength += 25;
//         if (password.match(/[A-Z]/)) strength += 25;
//         if (password.match(/[0-9]/)) strength += 25;
//         if (password.match(/[^a-zA-Z0-9]/)) strength += 25;
        
//         return Math.min(100, strength);
//     };

//     const strength = getStrength();
    
//     const getColor = () => {
//         if (strength < 50) return 'bg-red-500';
//         if (strength < 75) return 'bg-yellow-500';
//         return 'bg-green-500';
//     };

//     const getMessage = () => {
//         if (!password) return '';
//         if (strength < 50) return 'Weak password';
//         if (strength < 75) return 'Moderate password';
//         return 'Strong password';
//     };

//     if (!password) return null;

//     return (
//         <div className="mt-2">
//             <div className="flex items-center space-x-2">
//                 <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
//                     <div 
//                         className={`h-full ${getColor()} transition-all duration-300`}
//                         style={{ width: `${strength}%` }}
//                     />
//                 </div>
//                 <span className="text-xs text-gray-500">{getMessage()}</span>
//             </div>
//         </div>
//     );
// };

// export default PasswordStrength;