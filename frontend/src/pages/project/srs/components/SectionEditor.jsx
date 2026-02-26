import React, { useState } from 'react';
import Button from '../../../../components/common/Button';
import { Pencil, X } from 'lucide-react';

const SectionEditor = ({ section, onSubmit, onCancel, isSubmitting }) => {
    const [changeRequest, setChangeRequest] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (changeRequest.trim()) onSubmit(changeRequest);
    };

    const charCount = changeRequest.length;

    return (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm">
            {/* Header */}
            <div className="px-5 py-4 bg-neutral-950 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                        <Pencil size={13} strokeWidth={2} className="text-white/80" />
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-white tracking-tight">
                            Revise Section
                        </p>
                        <p className="text-xs text-neutral-400 mt-0.5">
                            {section.section_name}
                        </p>
                    </div>
                </div>
                <button
                    onClick={onCancel}
                    className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/60 hover:text-white transition-all duration-150 cursor-pointer"
                >
                    <X size={14} strokeWidth={2} />
                </button>
            </div>

            <div className="p-5 space-y-5">
                {/* Current content preview */}
                <div>
                    <p className="text-xs font-semibold text-neutral-600 uppercase tracking-wide mb-2">
                        Current Content
                    </p>
                    <div className="bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 max-h-44 overflow-y-auto">
                        <p className="text-xs text-neutral-600 whitespace-pre-wrap leading-relaxed">
                            {section.content || 'No content yet'}
                        </p>
                    </div>
                </div>

                {/* Revision form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">
                                What would you like to change?
                            </label>
                            <span className={`text-xs tabular-nums ${charCount > 400 ? 'text-amber-500' : 'text-neutral-400'}`}>
                                {charCount}/500
                            </span>
                        </div>
                        <textarea
                            value={changeRequest}
                            onChange={(e) => setChangeRequest(e.target.value)}
                            placeholder="e.g., Add more detail about user roles, clarify the authentication requirements, include edge cases for billing…"
                            rows={4}
                            maxLength={500}
                            required
                            style={{ resize: 'vertical', outline: 'none', fontFamily: 'inherit' }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#0a0a0a';
                                e.target.style.boxShadow = '0 0 0 3px rgba(10,10,10,0.08)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = '#e7e5e4';
                                e.target.style.boxShadow = 'none';
                            }}
                            className="w-full px-3.5 py-2.5 text-sm text-neutral-900 bg-white border border-stone-200 rounded-lg placeholder:text-neutral-300 transition-colors duration-150"
                        />
                        <p className="text-xs text-neutral-400 mt-1.5">
                            Be specific — the more detail you provide, the better the revision.
                        </p>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-1">
                        <Button type="button" variant="secondary" onClick={onCancel}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            isLoading={isSubmitting}
                            disabled={isSubmitting || !changeRequest.trim()}
                        >
                            Submit Revision Request
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SectionEditor;









// import React, { useState } from 'react';
// import Button from '../../../../components/common/Button';

// const SectionEditor = ({ section, onSubmit, onCancel, isSubmitting }) => {
//     const [changeRequest, setChangeRequest] = useState('');

//     const handleSubmit = (e) => {
//         e.preventDefault();
//         if (changeRequest.trim()) {
//             onSubmit(changeRequest);
//         }
//     };

//     return (
//         <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
//             <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600">
//                 <h3 className="text-lg font-semibold text-white">
//                     Revise Section: {section.section_name}
//                 </h3>
//                 <p className="text-sm text-blue-100 mt-1">
//                     Request changes to this section
//                 </p>
//             </div>
            
//             <div className="p-6">
//                 {/* Current Content Preview */}
//                 <div className="mb-6">
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                         Current Content:
//                     </label>
//                     <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 max-h-60 overflow-y-auto">
//                         <p className="text-sm text-gray-700 whitespace-pre-wrap">
//                             {section.content || 'No content yet'}
//                         </p>
//                     </div>
//                 </div>

//                 <form onSubmit={handleSubmit}>
//                     <div className="mb-6">
//                         <label className="block text-sm font-medium text-gray-700 mb-2">
//                             What would you like to change?
//                         </label>
//                         <textarea
//                             value={changeRequest}
//                             onChange={(e) => setChangeRequest(e.target.value)}
//                             placeholder="e.g., Add more details about user roles, Clarify the requirements, Include specific business rules..."
//                             rows={4}
//                             className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200"
//                             required
//                         />
//                         <p className="text-xs text-gray-500 mt-1">
//                             Be specific about what changes you want to see
//                         </p>
//                     </div>

//                     <div className="flex justify-end space-x-3">
//                         <Button
//                             type="button"
//                             variant="secondary"
//                             onClick={onCancel}
//                         >
//                             Cancel
//                         </Button>
//                         <Button
//                             type="submit"
//                             variant="primary"
//                             isLoading={isSubmitting}
//                             disabled={isSubmitting || !changeRequest.trim()}
//                         >
//                             {isSubmitting ? 'Submitting...' : 'Submit Revision Request'}
//                         </Button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// };

// export default SectionEditor;