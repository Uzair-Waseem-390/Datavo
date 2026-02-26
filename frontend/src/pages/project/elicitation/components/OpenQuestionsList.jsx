import React from 'react';
import { HelpCircle } from 'lucide-react';

const OpenQuestionsList = ({ questions }) => {
    if (!questions || questions.length === 0) return null;

    return (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
                <HelpCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                    <h4 className="text-sm font-semibold text-yellow-800 mb-2">
                        Questions to Answer
                    </h4>
                    <ul className="space-y-2">
                        {questions.map((question, index) => (
                            <li key={index} className="text-sm text-yellow-700 flex items-start">
                                <span className="mr-2">{index + 1}.</span>
                                {question}
                            </li>
                        ))}
                    </ul>
                    <p className="text-xs text-yellow-600 mt-3">
                        Answer these questions to help the AI better understand your requirements.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default OpenQuestionsList;