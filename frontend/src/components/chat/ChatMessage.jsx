import React from 'react';

const ChatMessage = ({ message, isUser, timestamp }) => {
    const formattedTime = timestamp
        ? new Date(timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        : '';

    if (isUser) {
        return (
            <div className="flex justify-end gap-2.5 group">
                <div className="max-w-xs lg:max-w-md">
                    <div
                        className="bg-neutral-900 text-white px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed"
                    >
                        {message}
                    </div>
                    {formattedTime && (
                        <p className="text-xs text-neutral-400 mt-1 text-right opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                            {formattedTime}
                        </p>
                    )}
                </div>
                {/* User avatar */}
                <div className="w-7 h-7 rounded-full bg-neutral-200 border border-stone-200 flex items-center justify-center flex-shrink-0 mt-1">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <circle cx="6" cy="4" r="2.5" fill="#71717a"/>
                        <path d="M1 10c0-2.2 2.2-4 5-4s5 1.8 5 4" stroke="#71717a" strokeWidth="1.2" strokeLinecap="round"/>
                    </svg>
                </div>
            </div>
        );
    }

    // AI message
    return (
        <div className="flex gap-2.5 group">
            {/* AI avatar */}
            <div className="w-7 h-7 rounded-lg bg-neutral-950 flex items-center justify-center flex-shrink-0 mt-1">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <rect x="1" y="1" width="6" height="6" rx="1.2" fill="white"/>
                    <rect x="9" y="1" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                    <rect x="1" y="9" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                    <rect x="9" y="9" width="6" height="6" rx="1.2" fill="white"/>
                </svg>
            </div>
            <div className="max-w-xs lg:max-w-md">
                <div className="bg-stone-100 border border-stone-200 px-4 py-3 rounded-2xl rounded-tl-sm text-sm text-neutral-800 leading-relaxed">
                    {/* Render newlines */}
                    {message.split('\n').map((line, i) => (
                        <span key={i}>
                            {line}
                            {i < message.split('\n').length - 1 && <br />}
                        </span>
                    ))}
                </div>
                {formattedTime && (
                    <p className="text-xs text-neutral-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                        {formattedTime}
                    </p>
                )}
            </div>
        </div>
    );
};

export default ChatMessage;




// import React from 'react';

// const ChatMessage = ({ message, isUser = false, timestamp }) => {
//     return (
//         <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} message-appear`}>
//             <div className={`
//                 max-w-[70%] rounded-2xl p-4
//                 ${isUser 
//                     ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-none' 
//                     : 'bg-white border border-gray-100 shadow-sm rounded-bl-none'
//                 }
//             `}>
//                 <p className="text-sm">{message}</p>
//                 {timestamp && (
//                     <p className={`
//                         text-xs mt-1 
//                         ${isUser ? 'text-blue-100' : 'text-gray-400'}
//                     `}>
//                         {new Date(timestamp).toLocaleTimeString()}
//                     </p>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default ChatMessage;