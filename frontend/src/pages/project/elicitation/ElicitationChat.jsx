import React, { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useElicitation } from './hooks/useElicitation';
import Container from '../../../components/layout/Container';
import PageTransition from '../../../components/layout/PageTransition';
import ChatMessage from '../../../components/chat/ChatMessage';
import ChatInput from '../../../components/chat/ChatInput';
import ThinkingAgent from '../../../components/chat/ThinkingAgent';
import Alert from '../../../components/common/Alert';
import Button from '../../../components/common/Button';
import QuotaDisplay from './components/QuotaDisplay';
import StructuredStateView from './components/StructuredStateView';
import OpenQuestionsList from './components/OpenQuestionsList';
import ProgressIndicator from './components/ProgressIndicator';
import { ArrowLeft, CheckCircle, ArrowRight } from 'lucide-react';

const ElicitationChat = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const messagesEndRef = useRef(null);

    const {
        messages,
        structuredState,
        openQuestions,
        isComplete,
        isThinking,
        quota,
        loading,
        error,
        sendMessage,
        refreshStatus,
    } = useElicitation(projectId);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isThinking]);

    // Redirect if not authenticated
    useEffect(() => {
        if (!isAuthenticated) navigate('/login');
    }, [isAuthenticated, navigate]);

    // Completion timer
    useEffect(() => {
        if (isComplete) {
            const timer = setTimeout(() => {}, 3000);
            return () => clearTimeout(timer);
        }
    }, [isComplete]);

    const handleSendMessage = async (message) => {
        try {
            await sendMessage(message);
        } catch (error) {
            // Error is handled in the hook
        }
    };

    const handleComplete = () => {
        navigate(`/project/${projectId}/srs`);
    };

    // ── Loading ──
    if (loading) {
        return (
            <div className="min-h-screen bg-stone-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 mx-auto mb-4">
                        <div className="w-10 h-10 rounded-full border-2 border-stone-200 border-t-neutral-900 animate-spin" />
                    </div>
                    <p className="text-sm text-neutral-500">Loading elicitation…</p>
                </div>
            </div>
        );
    }

    return (
        <PageTransition>
            <div className="min-h-screen bg-stone-50">

                {/* ── Top Nav ── */}
                <header className="bg-white border-b border-stone-200 sticky top-0 z-20">
                    <Container size="lg">
                        <div className="flex items-center justify-between h-14">
                            {/* Left */}
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-stone-100 transition-all duration-150 cursor-pointer"
                                >
                                    <ArrowLeft size={16} strokeWidth={2} />
                                </button>
                                <div className="w-px h-4 bg-stone-200" />
                                <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-md bg-neutral-950 flex items-center justify-center flex-shrink-0">
                                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                            <rect x="1" y="1" width="6" height="6" rx="1.2" fill="white"/>
                                            <rect x="9" y="1" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                                            <rect x="1" y="9" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                                            <rect x="9" y="9" width="6" height="6" rx="1.2" fill="white"/>
                                        </svg>
                                    </div>
                                    <span className="text-sm font-semibold text-neutral-900">
                                        Requirements Elicitation
                                    </span>
                                </div>

                                {/* Complete badge */}
                                {isComplete && (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full text-xs font-medium">
                                        <CheckCircle size={11} strokeWidth={2.5} />
                                        Complete
                                    </span>
                                )}
                            </div>

                            {/* Right — phase label */}
                            <span className="text-xs text-neutral-400 font-medium hidden sm:block">
                                Phase 1 of 6
                            </span>
                        </div>
                    </Container>
                </header>

                {/* ── Body ── */}
                <Container size="lg">
                    <div className="py-6">

                        {/* Error */}
                        {error && (
                            <div className="mb-5">
                                <Alert type="error" message={error} />
                            </div>
                        )}

                        {/* Main 2-col grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

                            {/* ── Chat column ── */}
                            <div className="lg:col-span-2 flex flex-col gap-4">

                                {/* Chat window */}
                                <div className="bg-white border border-stone-200 rounded-xl shadow-sm overflow-hidden flex flex-col">

                                    {/* Chat header strip */}
                                    <div className="px-5 py-3 border-b border-stone-100 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-emerald-400 block" />
                                            <span className="text-xs font-medium text-neutral-600">
                                                Datavo AI
                                            </span>
                                        </div>
                                        <span className="text-xs text-neutral-400">
                                            {messages.length} {messages.length === 1 ? 'message' : 'messages'}
                                        </span>
                                    </div>

                                    {/* Messages */}
                                    <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4" style={{ minHeight: '420px', maxHeight: '520px' }}>
                                        {messages.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center h-full text-center py-16">
                                                <div className="w-12 h-12 rounded-xl bg-stone-100 flex items-center justify-center mb-3">
                                                    <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
                                                        <rect x="1" y="1" width="6" height="6" rx="1.2" fill="#a8a29e"/>
                                                        <rect x="9" y="1" width="6" height="6" rx="1.2" fill="#a8a29e" fillOpacity="0.35"/>
                                                        <rect x="1" y="9" width="6" height="6" rx="1.2" fill="#a8a29e" fillOpacity="0.35"/>
                                                        <rect x="9" y="9" width="6" height="6" rx="1.2" fill="#a8a29e"/>
                                                    </svg>
                                                </div>
                                                <p className="text-sm text-neutral-500">Starting elicitation…</p>
                                            </div>
                                        ) : (
                                            messages.map((msg, index) => (
                                                <ChatMessage
                                                    key={index}
                                                    message={msg.content}
                                                    isUser={msg.sender === 'user'}
                                                    timestamp={msg.created_at}
                                                />
                                            ))
                                        )}

                                        {isThinking && <ThinkingAgent />}
                                        <div ref={messagesEndRef} />
                                    </div>

                                    {/* Input area */}
                                    <div className="px-4 py-3 border-t border-stone-100 bg-stone-50">
                                        <ChatInput
                                            onSendMessage={handleSendMessage}
                                            disabled={isThinking || isComplete || quota.remaining === 0}
                                            placeholder={
                                                isComplete
                                                    ? 'Elicitation complete — continue to SRS generation.'
                                                    : quota.remaining === 0
                                                    ? 'Daily quota exceeded. Please try again tomorrow.'
                                                    : 'Describe your project or answer the questions above…'
                                            }
                                        />
                                        <p className="text-xs text-neutral-400 mt-1.5 pl-1">
                                            Press <kbd className="px-1 py-0.5 bg-white border border-stone-200 rounded text-neutral-500 text-xs">Enter</kbd> to send
                                            &nbsp;·&nbsp;
                                            <kbd className="px-1 py-0.5 bg-white border border-stone-200 rounded text-neutral-500 text-xs">Shift+Enter</kbd> for new line
                                        </p>
                                    </div>
                                </div>

                                {/* Open questions */}
                                {openQuestions.length > 0 && (
                                    <OpenQuestionsList questions={openQuestions} />
                                )}

                                {/* Completion CTA */}
                                {isComplete && (
                                    <div className="flex justify-end">
                                        <Button
                                            variant="primary"
                                            onClick={handleComplete}
                                            className="flex items-center gap-2"
                                        >
                                            Continue to SRS Generation
                                            <ArrowRight size={15} strokeWidth={2.2} />
                                        </Button>
                                    </div>
                                )}
                            </div>

                            {/* ── Right sidebar ── */}
                            <div className="flex flex-col gap-4">

                                <QuotaDisplay
                                    used={quota.used}
                                    remaining={quota.remaining}
                                    total={quota.total}
                                />

                                <ProgressIndicator
                                    openQuestions={openQuestions}
                                    structuredState={structuredState}
                                />

                                <StructuredStateView state={structuredState} />

                                {/* Tips */}
                                <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-sm">
                                    <p className="text-xs font-semibold text-neutral-700 mb-3 tracking-tight">
                                        Tips for best results
                                    </p>
                                    <ul className="space-y-2">
                                        {[
                                            'Be specific about project requirements',
                                            'Mention all user roles and permissions',
                                            'Describe entities and relationships',
                                            'Include business rules and constraints',
                                            'Answer every question the AI asks',
                                        ].map((tip) => (
                                            <li key={tip} className="flex items-start gap-2 text-xs text-neutral-500">
                                                <span className="w-1 h-1 rounded-full bg-neutral-300 flex-shrink-0 mt-1.5" />
                                                {tip}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </Container>
            </div>
        </PageTransition>
    );
};

export default ElicitationChat;



// import React, { useEffect, useRef } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { useAuth } from '../../../context/AuthContext';
// import { useElicitation } from './hooks/useElicitation';
// import Container from '../../../components/layout/Container';
// import PageTransition from '../../../components/layout/PageTransition';
// import ChatMessage from '../../../components/chat/ChatMessage';
// import ChatInput from '../../../components/chat/ChatInput';
// import ThinkingAgent from '../../../components/chat/ThinkingAgent';
// import Alert from '../../../components/common/Alert';
// import Button from '../../../components/common/Button';
// import QuotaDisplay from './components/QuotaDisplay';
// import StructuredStateView from './components/StructuredStateView';
// import OpenQuestionsList from './components/OpenQuestionsList';
// import ProgressIndicator from './components/ProgressIndicator';
// import { ArrowLeft, CheckCircle } from 'lucide-react';

// const ElicitationChat = () => {
//     const { projectId } = useParams();
//     const navigate = useNavigate();
//     const { isAuthenticated } = useAuth();
//     const messagesEndRef = useRef(null);

//     const {
//         messages,
//         structuredState,
//         openQuestions,
//         isComplete,
//         isThinking,
//         quota,
//         loading,
//         error,
//         sendMessage,
//         refreshStatus
//     } = useElicitation(projectId);

//     // Scroll to bottom when messages change
//     useEffect(() => {
//         messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//     }, [messages, isThinking]);

//     // Redirect if not authenticated
//     useEffect(() => {
//         if (!isAuthenticated) {
//             navigate('/login');
//         }
//     }, [isAuthenticated, navigate]);

//     // Check if elicitation is complete
//     useEffect(() => {
//         if (isComplete) {
//             // Show completion message after a short delay
//             const timer = setTimeout(() => {
//                 // You could auto-navigate or show a modal here
//             }, 3000);
//             return () => clearTimeout(timer);
//         }
//     }, [isComplete]);

//     const handleSendMessage = async (message) => {
//         try {
//             await sendMessage(message);
//         } catch (error) {
//             // Error is handled in the hook
//         }
//     };

//     const handleComplete = () => {
//         navigate(`/project/${projectId}/srs`);
//     };

//     if (loading) {
//         return (
//             <Container>
//                 <div className="min-h-screen flex items-center justify-center">
//                     <div className="text-center">
//                         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
//                         <p className="text-gray-600 mt-4">Loading elicitation...</p>
//                     </div>
//                 </div>
//             </Container>
//         );
//     }

//     return (
//         <PageTransition>
//             <div className="min-h-screen bg-gray-50">
//                 {/* Header */}
//                 <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
//                     <Container>
//                         <div className="flex items-center justify-between h-16">
//                             <div className="flex items-center space-x-4">
//                                 <button
//                                     onClick={() => navigate(-1)}
//                                     className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
//                                 >
//                                     <ArrowLeft className="w-5 h-5 text-gray-600" />
//                                 </button>
//                                 <h1 className="text-xl font-semibold text-gray-900">
//                                     Requirements Elicitation
//                                 </h1>
//                                 {isComplete && (
//                                     <span className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
//                                         <CheckCircle className="w-4 h-4" />
//                                         <span>Complete</span>
//                                     </span>
//                                 )}
//                             </div>
//                             <div className="text-sm text-gray-500">
//                                 Phase 1 of 6
//                             </div>
//                         </div>
//                     </Container>
//                 </div>

//                 <Container size="lg">
//                     <div className="py-6">
//                         {/* Error Alert */}
//                         {error && (
//                             <div className="mb-6">
//                                 <Alert type="error" message={error} />
//                             </div>
//                         )}

//                         {/* Main Grid */}
//                         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//                             {/* Left Column - Chat */}
//                             <div className="lg:col-span-2">
//                                 <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//                                     {/* Chat Messages */}
//                                     <div className="h-[500px] overflow-y-auto p-6 space-y-4">
//                                         {messages.length === 0 ? (
//                                             <div className="text-center text-gray-500 mt-20">
//                                                 <p>No messages yet. Start the conversation!</p>
//                                             </div>
//                                         ) : (
//                                             messages.map((msg, index) => (
//                                                 <ChatMessage
//                                                     key={index}
//                                                     message={msg.content}
//                                                     isUser={msg.sender === 'user'}
//                                                     timestamp={msg.created_at}
//                                                 />
//                                             ))
//                                         )}
                                        
//                                         {/* Thinking Indicator */}
//                                         {isThinking && <ThinkingAgent />}
                                        
//                                         {/* Auto-scroll anchor */}
//                                         <div ref={messagesEndRef} />
//                                     </div>

//                                     {/* Chat Input */}
//                                     <div className="border-t border-gray-200 p-4 bg-gray-50">
//                                         <ChatInput
//                                             onSendMessage={handleSendMessage}
//                                             disabled={isThinking || isComplete || quota.remaining === 0}
//                                             placeholder={
//                                                 isComplete 
//                                                     ? "Elicitation complete! Continue to SRS generation."
//                                                     : quota.remaining === 0
//                                                         ? "Daily quota exceeded. Please try again tomorrow."
//                                                         : "Type your message here..."
//                                             }
//                                         />
//                                     </div>
//                                 </div>

//                                 {/* Open Questions */}
//                                 {openQuestions.length > 0 && (
//                                     <div className="mt-6">
//                                         <OpenQuestionsList questions={openQuestions} />
//                                     </div>
//                                 )}

//                                 {/* Completion Button */}
//                                 {isComplete && (
//                                     <div className="mt-6 flex justify-end">
//                                         <Button
//                                             variant="primary"
//                                             onClick={handleComplete}
//                                             className="flex items-center space-x-2"
//                                         >
//                                             <span>Continue to SRS Generation</span>
//                                             <ArrowLeft className="w-4 h-4 rotate-180" />
//                                         </Button>
//                                     </div>
//                                 )}
//                             </div>

//                             {/* Right Column - Info Panels */}
//                             <div className="space-y-6">
//                                 {/* Quota Display */}
//                                 <QuotaDisplay
//                                     used={quota.used}
//                                     remaining={quota.remaining}
//                                     total={quota.total}
//                                 />

//                                 {/* Progress Indicator */}
//                                 <ProgressIndicator
//                                     openQuestions={openQuestions}
//                                     structuredState={structuredState}
//                                 />

//                                 {/* Structured State View */}
//                                 <StructuredStateView state={structuredState} />

//                                 {/* Quick Tips */}
//                                 <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
//                                     <h4 className="text-sm font-semibold text-blue-800 mb-2">
//                                         💡 Tips
//                                     </h4>
//                                     <ul className="space-y-2 text-xs text-blue-700">
//                                         <li>• Be specific about your project requirements</li>
//                                         <li>• Mention all user roles and their permissions</li>
//                                         <li>• Describe key entities and their relationships</li>
//                                         <li>• Include business rules and constraints</li>
//                                         <li>• Answer all questions the AI asks</li>
//                                     </ul>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </Container>
//             </div>
//         </PageTransition>
//     );
// };

// export default ElicitationChat;