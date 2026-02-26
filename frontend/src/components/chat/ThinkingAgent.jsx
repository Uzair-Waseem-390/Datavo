import React from 'react';

const ThinkingAgent = () => {
    return (
        <>
            <style>{`
                @keyframes blink {
                    0%, 80%, 100% { opacity: 0.2; transform: scale(0.85); }
                    40%           { opacity: 1;   transform: scale(1);    }
                }
                .dot-1 { animation: blink 1.2s ease-in-out infinite 0ms;   }
                .dot-2 { animation: blink 1.2s ease-in-out infinite 200ms; }
                .dot-3 { animation: blink 1.2s ease-in-out infinite 400ms; }
            `}</style>

            <div className="flex gap-2.5">
                {/* AI avatar */}
                <div className="w-7 h-7 rounded-lg bg-neutral-950 flex items-center justify-center flex-shrink-0 mt-1">
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                        <rect x="1" y="1" width="6" height="6" rx="1.2" fill="white"/>
                        <rect x="9" y="1" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                        <rect x="1" y="9" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                        <rect x="9" y="9" width="6" height="6" rx="1.2" fill="white"/>
                    </svg>
                </div>

                {/* Bubble */}
                <div className="bg-stone-100 border border-stone-200 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dot-1 block" />
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dot-2 block" />
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dot-3 block" />
                </div>
            </div>
        </>
    );
};

export default ThinkingAgent;









// import React from 'react';

// const ThinkingAgent = () => {
//     return (
//         <div className="flex items-start space-x-3 message-appear">
//             <div className="flex-shrink-0">
//                 <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
//                     <span className="text-white text-xs">AI</span>
//                 </div>
//             </div>
//             <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none p-4 shadow-sm">
//                 <div className="flex space-x-2">
//                     <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
//                     <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
//                     <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
//                 </div>
//                 <p className="text-xs text-gray-500 mt-2">Agent is thinking...</p>
//             </div>
//         </div>
//     );
// };

// export default ThinkingAgent;