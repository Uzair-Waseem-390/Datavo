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
import { ArrowLeft, CheckCircle } from 'lucide-react';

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
        refreshStatus
    } = useElicitation(projectId);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isThinking]);

    // Redirect if not authenticated
    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    // Check if elicitation is complete
    useEffect(() => {
        if (isComplete) {
            // Show completion message after a short delay
            const timer = setTimeout(() => {
                // You could auto-navigate or show a modal here
            }, 3000);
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

    if (loading) {
        return (
            <Container>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading elicitation...</p>
                    </div>
                </div>
            </Container>
        );
    }

    return (
        <PageTransition>
            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                    <Container>
                        <div className="flex items-center justify-between h-16">
                            <div className="flex items-center space-x-4">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                                </button>
                                <h1 className="text-xl font-semibold text-gray-900">
                                    Requirements Elicitation
                                </h1>
                                {isComplete && (
                                    <span className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                                        <CheckCircle className="w-4 h-4" />
                                        <span>Complete</span>
                                    </span>
                                )}
                            </div>
                            <div className="text-sm text-gray-500">
                                Phase 1 of 6
                            </div>
                        </div>
                    </Container>
                </div>

                <Container size="lg">
                    <div className="py-6">
                        {/* Error Alert */}
                        {error && (
                            <div className="mb-6">
                                <Alert type="error" message={error} />
                            </div>
                        )}

                        {/* Main Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Left Column - Chat */}
                            <div className="lg:col-span-2">
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                    {/* Chat Messages */}
                                    <div className="h-[500px] overflow-y-auto p-6 space-y-4">
                                        {messages.length === 0 ? (
                                            <div className="text-center text-gray-500 mt-20">
                                                <p>No messages yet. Start the conversation!</p>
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
                                        
                                        {/* Thinking Indicator */}
                                        {isThinking && <ThinkingAgent />}
                                        
                                        {/* Auto-scroll anchor */}
                                        <div ref={messagesEndRef} />
                                    </div>

                                    {/* Chat Input */}
                                    <div className="border-t border-gray-200 p-4 bg-gray-50">
                                        <ChatInput
                                            onSendMessage={handleSendMessage}
                                            disabled={isThinking || isComplete || quota.remaining === 0}
                                            placeholder={
                                                isComplete 
                                                    ? "Elicitation complete! Continue to SRS generation."
                                                    : quota.remaining === 0
                                                        ? "Daily quota exceeded. Please try again tomorrow."
                                                        : "Type your message here..."
                                            }
                                        />
                                    </div>
                                </div>

                                {/* Open Questions */}
                                {openQuestions.length > 0 && (
                                    <div className="mt-6">
                                        <OpenQuestionsList questions={openQuestions} />
                                    </div>
                                )}

                                {/* Completion Button */}
                                {isComplete && (
                                    <div className="mt-6 flex justify-end">
                                        <Button
                                            variant="primary"
                                            onClick={handleComplete}
                                            className="flex items-center space-x-2"
                                        >
                                            <span>Continue to SRS Generation</span>
                                            <ArrowLeft className="w-4 h-4 rotate-180" />
                                        </Button>
                                    </div>
                                )}
                            </div>

                            {/* Right Column - Info Panels */}
                            <div className="space-y-6">
                                {/* Quota Display */}
                                <QuotaDisplay
                                    used={quota.used}
                                    remaining={quota.remaining}
                                    total={quota.total}
                                />

                                {/* Progress Indicator */}
                                <ProgressIndicator
                                    openQuestions={openQuestions}
                                    structuredState={structuredState}
                                />

                                {/* Structured State View */}
                                <StructuredStateView state={structuredState} />

                                {/* Quick Tips */}
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <h4 className="text-sm font-semibold text-blue-800 mb-2">
                                        💡 Tips
                                    </h4>
                                    <ul className="space-y-2 text-xs text-blue-700">
                                        <li>• Be specific about your project requirements</li>
                                        <li>• Mention all user roles and their permissions</li>
                                        <li>• Describe key entities and their relationships</li>
                                        <li>• Include business rules and constraints</li>
                                        <li>• Answer all questions the AI asks</li>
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