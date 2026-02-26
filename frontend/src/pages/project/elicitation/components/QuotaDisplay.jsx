import React from 'react';
import { Zap } from 'lucide-react';

const QuotaDisplay = ({ used, remaining, total }) => {
    const safeTotal = total || 1;
    const percentage = Math.min(100, Math.round((used / safeTotal) * 100));

    const getBarColor = () => {
        if (percentage < 50) return 'bg-emerald-500';
        if (percentage < 80) return 'bg-amber-400';
        return 'bg-red-400';
    };

    const getLabelColor = () => {
        if (percentage < 50) return 'text-emerald-600';
        if (percentage < 80) return 'text-amber-600';
        return 'text-red-500';
    };

    return (
        <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-stone-100 flex items-center justify-center">
                        <Zap size={12} strokeWidth={2} className="text-neutral-500" />
                    </div>
                    <span className="text-xs font-semibold text-neutral-700 tracking-tight">
                        Daily AI Quota
                    </span>
                </div>
                <span className={`text-xs font-semibold tabular-nums ${getLabelColor()}`}>
                    {used}/{total}
                </span>
            </div>

            {/* Bar */}
            <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden mb-2">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${getBarColor()}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {/* Footer text */}
            <p className="text-xs text-neutral-400">
                {remaining > 0
                    ? <><span className="font-medium text-neutral-600">{remaining}</span> generations remaining today</>
                    : <span className="text-red-500">Quota exceeded — resets tomorrow</span>
                }
            </p>
        </div>
    );
};

export default QuotaDisplay;



// import React from 'react';
// import { AlertCircle } from 'lucide-react';

// const QuotaDisplay = ({ used, remaining, total }) => {
//     const percentage = (used / total) * 100;
    
//     const getColorClass = () => {
//         if (percentage < 50) return 'bg-green-500';
//         if (percentage < 80) return 'bg-yellow-500';
//         return 'bg-red-500';
//     };

//     return (
//         <div className="bg-white rounded-lg border border-gray-200 p-4">
//             <div className="flex items-center justify-between mb-2">
//                 <div className="flex items-center space-x-2">
//                     <AlertCircle className="w-4 h-4 text-gray-500" />
//                     <span className="text-sm font-medium text-gray-700">Daily AI Quota</span>
//                 </div>
//                 <span className="text-sm text-gray-600">
//                     {used} / {total} used
//                 </span>
//             </div>
            
//             <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
//                 <div 
//                     className={`h-full ${getColorClass()} transition-all duration-300`}
//                     style={{ width: `${percentage}%` }}
//                 />
//             </div>
            
//             <p className="text-xs text-gray-500 mt-2">
//                 {remaining > 0 
//                     ? `${remaining} AI generations remaining today`
//                     : 'No quota remaining. Please try again tomorrow.'
//                 }
//             </p>
//         </div>
//     );
// };

// export default QuotaDisplay;