import React from 'react';
import { AlertCircle } from 'lucide-react';

const QuotaDisplay = ({ used, remaining, total }) => {
    const percentage = (used / total) * 100;
    
    const getColorClass = () => {
        if (percentage < 50) return 'bg-green-500';
        if (percentage < 80) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Daily AI Quota</span>
                </div>
                <span className="text-sm text-gray-600">
                    {used} / {total} used
                </span>
            </div>
            
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                    className={`h-full ${getColorClass()} transition-all duration-300`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
            
            <p className="text-xs text-gray-500 mt-2">
                {remaining > 0 
                    ? `${remaining} AI generations remaining today`
                    : 'No quota remaining. Please try again tomorrow.'
                }
            </p>
        </div>
    );
};

export default QuotaDisplay;