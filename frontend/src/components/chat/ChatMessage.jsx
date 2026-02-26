import React from 'react';

const ChatMessage = ({ message, isUser = false, timestamp }) => {
    return (
        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} message-appear`}>
            <div className={`
                max-w-[70%] rounded-2xl p-4
                ${isUser 
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-none' 
                    : 'bg-white border border-gray-100 shadow-sm rounded-bl-none'
                }
            `}>
                <p className="text-sm">{message}</p>
                {timestamp && (
                    <p className={`
                        text-xs mt-1 
                        ${isUser ? 'text-blue-100' : 'text-gray-400'}
                    `}>
                        {new Date(timestamp).toLocaleTimeString()}
                    </p>
                )}
            </div>
        </div>
    );
};

export default ChatMessage;