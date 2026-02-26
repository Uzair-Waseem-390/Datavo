import React from 'react';

const ThinkingAgent = () => {
    return (
        <div className="flex items-start space-x-3 message-appear">
            <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">AI</span>
                </div>
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none p-4 shadow-sm">
                <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <p className="text-xs text-gray-500 mt-2">Agent is thinking...</p>
            </div>
        </div>
    );
};

export default ThinkingAgent;