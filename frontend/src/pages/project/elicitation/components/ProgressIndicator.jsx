import React from 'react';
import { CheckCircle, Circle } from 'lucide-react';

const ProgressIndicator = ({ openQuestions, structuredState }) => {
    if (!structuredState) return null;

    const fields = [
        { name: 'Project Name',   filled: !!structuredState.project_name },
        { name: 'Actors',         filled: (structuredState.actors?.length ?? 0) > 0 },
        { name: 'Entities',       filled: (structuredState.entities?.length ?? 0) > 0 },
        { name: 'Features',       filled: (structuredState.features?.length ?? 0) > 0 },
        { name: 'Business Rules', filled: (structuredState.business_rules?.length ?? 0) > 0 },
        { name: 'Constraints',    filled: (structuredState.constraints?.length ?? 0) > 0 },
        { name: 'Non-Functional', filled: (structuredState.non_functional_requirements?.length ?? 0) > 0 },
    ];

    const filledCount = fields.filter(f => f.filled).length;
    const percentage  = Math.round((filledCount / fields.length) * 100);

    const getAccentColor = () => {
        if (percentage < 30) return { bar: 'bg-red-400',    text: 'text-red-500'    };
        if (percentage < 70) return { bar: 'bg-amber-400',  text: 'text-amber-600'  };
        return                      { bar: 'bg-emerald-500', text: 'text-emerald-600' };
    };

    const colors = getAccentColor();

    return (
        <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-neutral-700 tracking-tight">
                    Requirements Progress
                </span>
                <span className={`text-xs font-bold tabular-nums ${colors.text}`}>
                    {percentage}%
                </span>
            </div>

            {/* Bar */}
            <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden mb-4">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${colors.bar}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {/* Field checklist */}
            <div className="space-y-2">
                {fields.map((field) => (
                    <div key={field.name} className="flex items-center justify-between">
                        <span className={`text-xs ${field.filled ? 'text-neutral-700' : 'text-neutral-400'}`}>
                            {field.name}
                        </span>
                        {field.filled
                            ? <CheckCircle size={13} strokeWidth={2} className="text-emerald-500 flex-shrink-0" />
                            : <Circle     size={13} strokeWidth={1.5} className="text-stone-300 flex-shrink-0" />
                        }
                    </div>
                ))}
            </div>

            {/* Open questions count */}
            {openQuestions?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs text-neutral-500">Pending questions</span>
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                        {openQuestions.length}
                    </span>
                </div>
            )}
        </div>
    );
};

export default ProgressIndicator;




// import React from 'react';
// import { CheckCircle, Circle, AlertCircle } from 'lucide-react';

// const ProgressIndicator = ({ openQuestions, structuredState }) => {
//     if (!structuredState) return null;

//     // Calculate completion percentage based on filled fields
//     const fields = [
//         { name: 'Project Name', filled: !!structuredState.project_name },
//         { name: 'Actors', filled: structuredState.actors?.length > 0 },
//         { name: 'Entities', filled: structuredState.entities?.length > 0 },
//         { name: 'Features', filled: structuredState.features?.length > 0 },
//         { name: 'Business Rules', filled: structuredState.business_rules?.length > 0 },
//         { name: 'Constraints', filled: structuredState.constraints?.length > 0 },
//         { name: 'Non-Functional', filled: structuredState.non_functional_requirements?.length > 0 }
//     ];

//     const filledCount = fields.filter(f => f.filled).length;
//     const totalFields = fields.length;
//     const percentage = Math.round((filledCount / totalFields) * 100);

//     const getStatusColor = () => {
//         if (percentage < 30) return 'text-red-500';
//         if (percentage < 70) return 'text-yellow-500';
//         return 'text-green-500';
//     };

//     return (
//         <div className="bg-white rounded-lg border border-gray-200 p-4">
//             <div className="flex items-center justify-between mb-3">
//                 <h4 className="text-sm font-medium text-gray-700">Elicitation Progress</h4>
//                 <span className={`text-lg font-semibold ${getStatusColor()}`}>
//                     {percentage}%
//                 </span>
//             </div>

//             {/* Progress Bar */}
//             <div className="w-full h-2 bg-gray-200 rounded-full mb-4">
//                 <div 
//                     className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-300"
//                     style={{ width: `${percentage}%` }}
//                 />
//             </div>

//             {/* Field List */}
//             <div className="space-y-2">
//                 {fields.map((field, index) => (
//                     <div key={index} className="flex items-center justify-between">
//                         <span className="text-xs text-gray-600">{field.name}</span>
//                         {field.filled ? (
//                             <CheckCircle className="w-4 h-4 text-green-500" />
//                         ) : (
//                             <Circle className="w-4 h-4 text-gray-300" />
//                         )}
//                     </div>
//                 ))}
//             </div>

//             {/* Questions Remaining */}
//             {openQuestions?.length > 0 && (
//                 <div className="mt-3 pt-3 border-t border-gray-100">
//                     <div className="flex items-center justify-between">
//                         <span className="text-xs text-gray-600">Questions Remaining</span>
//                         <span className="text-sm font-medium text-yellow-600">
//                             {openQuestions.length}
//                         </span>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default ProgressIndicator;