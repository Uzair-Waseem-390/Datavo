import React from 'react';
import { MessageCircleQuestion } from 'lucide-react';

const OpenQuestionsList = ({ questions }) => {
    if (!questions || questions.length === 0) return null;

    return (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            {/* Header */}
            <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-md bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <MessageCircleQuestion size={13} strokeWidth={2} className="text-amber-600" />
                </div>
                <span className="text-xs font-semibold text-amber-800 tracking-tight">
                    Questions to Answer
                </span>
                <span className="ml-auto inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-200 text-amber-800 text-xs font-bold">
                    {questions.length}
                </span>
            </div>

            {/* List */}
            <ol className="space-y-2">
                {questions.map((question, index) => (
                    <li key={index} className="flex items-start gap-2.5 text-xs text-amber-900">
                        <span className="flex-shrink-0 w-4 h-4 rounded-full bg-amber-200 text-amber-700 font-semibold flex items-center justify-center text-xs mt-0.5">
                            {index + 1}
                        </span>
                        <span className="leading-relaxed">{question}</span>
                    </li>
                ))}
            </ol>

            <p className="text-xs text-amber-600 mt-3 pt-3 border-t border-amber-200">
                Address these in your next message to complete the elicitation.
            </p>
        </div>
    );
};

export default OpenQuestionsList;






// import React from 'react';
// import { HelpCircle } from 'lucide-react';

// const OpenQuestionsList = ({ questions }) => {
//     if (!questions || questions.length === 0) return null;

//     return (
//         <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
//             <div className="flex items-start space-x-3">
//                 <HelpCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
//                 <div>
//                     <h4 className="text-sm font-semibold text-yellow-800 mb-2">
//                         Questions to Answer
//                     </h4>
//                     <ul className="space-y-2">
//                         {questions.map((question, index) => (
//                             <li key={index} className="text-sm text-yellow-700 flex items-start">
//                                 <span className="mr-2">{index + 1}.</span>
//                                 {question}
//                             </li>
//                         ))}
//                     </ul>
//                     <p className="text-xs text-yellow-600 mt-3">
//                         Answer these questions to help the AI better understand your requirements.
//                     </p>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default OpenQuestionsList;