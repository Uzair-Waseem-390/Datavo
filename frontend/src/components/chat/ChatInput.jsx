import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

const ChatInput = ({ onSendMessage, disabled, placeholder }) => {
    const [value, setValue] = useState('');
    const textareaRef = useRef(null);

    // Auto-resize textarea
    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = Math.min(el.scrollHeight, 140) + 'px';
    }, [value]);

    const handleSend = () => {
        const trimmed = value.trim();
        if (!trimmed || disabled) return;
        onSendMessage(trimmed);
        setValue('');
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const canSend = value.trim().length > 0 && !disabled;

    return (
        <div
            className="flex items-end gap-2.5 bg-white border border-stone-200 rounded-xl px-3 py-2.5 transition-all duration-150"
            style={{
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}
        >
            <textarea
                ref={textareaRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                placeholder={placeholder || 'Type your message…'}
                rows={1}
                style={{
                    resize: 'none',
                    outline: 'none',
                    overflowY: 'auto',
                    maxHeight: '140px',
                    fontFamily: 'inherit',
                    lineHeight: '1.5',
                }}
                className={[
                    'flex-1 bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400',
                    'border-none focus:ring-0',
                    disabled ? 'cursor-not-allowed opacity-50' : '',
                ].join(' ')}
            />

            <button
                onClick={handleSend}
                disabled={!canSend}
                className={[
                    'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-150',
                    canSend
                        ? 'bg-neutral-950 text-white hover:bg-neutral-800 cursor-pointer'
                        : 'bg-stone-100 text-neutral-300 cursor-not-allowed',
                ].join(' ')}
            >
                <ArrowUp size={15} strokeWidth={2.2} />
            </button>
        </div>
    );
};

export default ChatInput;


// import React, { useState } from 'react';

// const ChatInput = ({ onSendMessage, disabled = false, placeholder = "Type your message..." }) => {
//     const [message, setMessage] = useState('');

//     const handleSubmit = (e) => {
//         e.preventDefault();
//         if (message.trim() && !disabled) {
//             onSendMessage(message);
//             setMessage('');
//         }
//     };

//     return (
//         <form onSubmit={handleSubmit} className="flex space-x-3">
//             <input
//                 type="text"
//                 value={message}
//                 onChange={(e) => setMessage(e.target.value)}
//                 placeholder={placeholder}
//                 disabled={disabled}
//                 className="flex-1 premium-input"
//             />
//             <button
//                 type="submit"
//                 disabled={disabled || !message.trim()}
//                 className="btn-primary px-6 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
//             >
//                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
//                 </svg>
//             </button>
//         </form>
//     );
// };

// export default ChatInput;