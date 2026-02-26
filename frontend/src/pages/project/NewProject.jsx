import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { projectService } from '../../services/projectService';
import Container from '../../components/layout/Container';
import PageTransition from '../../components/layout/PageTransition';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import { ArrowLeft, Sparkles } from 'lucide-react';

const NewProject = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [formData, setFormData] = useState({ name: '', description: '' });
    const [errors, setErrors]     = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError]   = useState('');

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name.trim()) {
            newErrors.name = 'Project name is required';
        } else if (formData.name.length < 3) {
            newErrors.name = 'Project name must be at least 3 characters';
        }
        if (formData.description && formData.description.length > 500) {
            newErrors.description = 'Description must be less than 500 characters';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');
        if (!validateForm()) return;
        setIsLoading(true);
        try {
            const newProject = await projectService.createProject({
                name: formData.name,
                description: formData.description || undefined,
            });
            navigate(`/project/${newProject.project_id}/elicitation`);
        } catch (error) {
            setApiError(error.response?.data?.detail || 'Failed to create project');
        } finally {
            setIsLoading(false);
        }
    };

    const charCount = formData.description.length;

    return (
        <PageTransition>
            <div className="min-h-screen bg-stone-50">

                {/* ── Top bar ── */}
                <header className="bg-white border-b border-stone-200 sticky top-0 z-20">
                    <Container>
                        <div className="flex items-center gap-3 h-14">
                            <button
                                onClick={() => navigate(-1)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-stone-100 transition-all duration-150 cursor-pointer"
                            >
                                <ArrowLeft size={16} strokeWidth={2} />
                            </button>
                            <div className="w-px h-4 bg-stone-200" />
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-md bg-neutral-950 flex items-center justify-center flex-shrink-0">
                                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                        <rect x="1" y="1" width="6" height="6" rx="1.2" fill="white"/>
                                        <rect x="9" y="1" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                                        <rect x="1" y="9" width="6" height="6" rx="1.2" fill="white" fillOpacity="0.35"/>
                                        <rect x="9" y="9" width="6" height="6" rx="1.2" fill="white"/>
                                    </svg>
                                </div>
                                <span className="text-sm font-semibold text-neutral-900">New Project</span>
                            </div>
                        </div>
                    </Container>
                </header>

                {/* ── Content ── */}
                <Container size="sm">
                    <div className="py-12">

                        {/* Page title */}
                        <div className="mb-8 text-center">
                            <h1 className="text-2xl font-bold text-neutral-900 tracking-tight mb-1.5">
                                Create a new project
                            </h1>
                            <p className="text-sm text-neutral-500">
                                Give your project a name and optional description to get started.
                            </p>
                        </div>

                        {/* Card */}
                        <div className="bg-white border border-stone-200 rounded-2xl shadow-sm p-8">

                            {apiError && (
                                <div className="mb-6">
                                    <Alert type="error" message={apiError} onClose={() => setApiError('')} />
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">

                                {/* Project Name */}
                                <Input
                                    label="Project Name"
                                    name="name"
                                    type="text"
                                    placeholder="e.g., E-commerce Platform"
                                    value={formData.name}
                                    onChange={handleChange}
                                    error={errors.name}
                                    required
                                />

                                {/* Description */}
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">
                                            Description{' '}
                                            <span className="normal-case font-normal text-neutral-400">
                                                (optional)
                                            </span>
                                        </label>
                                        <span className={`text-xs ${charCount > 450 ? 'text-amber-500' : 'text-neutral-400'}`}>
                                            {charCount}/500
                                        </span>
                                    </div>
                                    <textarea
                                        name="description"
                                        rows={4}
                                        placeholder="Briefly describe your project..."
                                        value={formData.description}
                                        onChange={handleChange}
                                        style={{ resize: 'vertical', outline: 'none' }}
                                        onFocus={(e) => {
                                            e.target.style.borderColor = '#0a0a0a';
                                            e.target.style.boxShadow = '0 0 0 3px rgba(10,10,10,0.08)';
                                        }}
                                        onBlur={(e) => {
                                            e.target.style.borderColor = errors.description ? '#f87171' : '#e7e5e4';
                                            e.target.style.boxShadow = 'none';
                                        }}
                                        className={[
                                            'w-full px-3 py-2.5 text-sm text-neutral-900 bg-white',
                                            'border rounded-lg placeholder:text-neutral-300',
                                            'transition-colors duration-150',
                                            errors.description ? 'border-red-400' : 'border-stone-200',
                                        ].join(' ')}
                                    />
                                    {errors.description && (
                                        <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                <circle cx="6" cy="6" r="5" stroke="#ef4444" strokeWidth="1.2"/>
                                                <path d="M6 3.5V6.5M6 8h.01" stroke="#ef4444" strokeWidth="1.2" strokeLinecap="round"/>
                                            </svg>
                                            {errors.description}
                                        </p>
                                    )}
                                </div>

                                {/* Info box */}
                                <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 flex gap-3">
                                    <div className="w-7 h-7 rounded-lg bg-white border border-stone-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Sparkles size={13} strokeWidth={1.8} className="text-neutral-500" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-neutral-700 mb-1">
                                            What happens next?
                                        </p>
                                        <p className="text-xs text-neutral-500 leading-relaxed">
                                            After creating your project, you'll enter the requirements elicitation phase
                                            where AI will ask structured questions to understand your database needs —
                                            generating an accurate SRS and schema.
                                        </p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex justify-end items-center gap-2.5 pt-2">
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => navigate(-1)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        isLoading={isLoading}
                                        disabled={isLoading}
                                    >
                                        Create Project
                                    </Button>
                                </div>

                            </form>
                        </div>
                    </div>
                </Container>
            </div>
        </PageTransition>
    );
};

export default NewProject;





// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../../context/AuthContext';
// import { projectService } from '../../services/projectService';
// import Container from '../../components/layout/Container';
// import PageTransition from '../../components/layout/PageTransition';
// import Input from '../../components/common/Input';
// import Button from '../../components/common/Button';
// import Alert from '../../components/common/Alert';
// import Card from '../../components/common/Card';
// import { ArrowLeft } from 'lucide-react';

// const NewProject = () => {
//     const navigate = useNavigate();
//     const { user } = useAuth();

//     const [formData, setFormData] = useState({
//         name: '',
//         description: ''
//     });

//     const [errors, setErrors] = useState({});
//     const [isLoading, setIsLoading] = useState(false);
//     const [apiError, setApiError] = useState('');

//     const validateForm = () => {
//         const newErrors = {};

//         if (!formData.name.trim()) {
//             newErrors.name = 'Project name is required';
//         } else if (formData.name.length < 3) {
//             newErrors.name = 'Project name must be at least 3 characters';
//         }

//         if (formData.description && formData.description.length > 500) {
//             newErrors.description = 'Description must be less than 500 characters';
//         }

//         setErrors(newErrors);
//         return Object.keys(newErrors).length === 0;
//     };

//     const handleChange = (e) => {
//         const { name, value } = e.target;
//         setFormData(prev => ({
//             ...prev,
//             [name]: value
//         }));
//         // Clear error for this field
//         if (errors[name]) {
//             setErrors(prev => ({
//                 ...prev,
//                 [name]: ''
//             }));
//         }
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setApiError('');

//         if (!validateForm()) {
//             return;
//         }

//         setIsLoading(true);

//         try {
//             const newProject = await projectService.createProject({
//                 name: formData.name,
//                 description: formData.description || undefined
//             });
            
//             // Navigate to elicitation chat
//             navigate(`/project/${newProject.project_id}/elicitation`);
//         } catch (error) {
//             setApiError(error.response?.data?.detail || 'Failed to create project');
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     return (
//         <PageTransition>
//             <div className="min-h-screen bg-gray-50">
//                 {/* Header */}
//                 <div className="bg-white border-b border-gray-200">
//                     <Container>
//                         <div className="flex items-center space-x-4 h-16">
//                             <button
//                                 onClick={() => navigate(-1)}
//                                 className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
//                             >
//                                 <ArrowLeft className="w-5 h-5 text-gray-600" />
//                             </button>
//                             <h1 className="text-xl font-semibold text-gray-900">
//                                 Create New Project
//                             </h1>
//                         </div>
//                     </Container>
//                 </div>

//                 <Container size="sm">
//                     <div className="py-12">
//                         <Card padding="lg">
//                             {apiError && (
//                                 <div className="mb-6">
//                                     <Alert type="error" message={apiError} />
//                                 </div>
//                             )}

//                             <form onSubmit={handleSubmit} className="space-y-6">
//                                 {/* Project Name */}
//                                 <Input
//                                     label="Project Name"
//                                     name="name"
//                                     type="text"
//                                     placeholder="e.g., E-commerce Platform"
//                                     value={formData.name}
//                                     onChange={handleChange}
//                                     error={errors.name}
//                                     required
//                                 />

//                                 {/* Project Description */}
//                                 <div>
//                                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                                         Description <span className="text-gray-400">(optional)</span>
//                                     </label>
//                                     <textarea
//                                         name="description"
//                                         rows={4}
//                                         placeholder="Briefly describe your project..."
//                                         value={formData.description}
//                                         onChange={handleChange}
//                                         className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200"
//                                     />
//                                     {errors.description && (
//                                         <p className="mt-1 text-sm text-red-600">{errors.description}</p>
//                                     )}
//                                     <p className="text-xs text-gray-400 mt-1">
//                                         Max 500 characters
//                                     </p>
//                                 </div>

//                                 {/* Info Box */}
//                                 <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
//                                     <h4 className="text-sm font-semibold text-blue-800 mb-2">
//                                         What happens next?
//                                     </h4>
//                                     <p className="text-sm text-blue-700">
//                                         After creating your project, you'll enter the requirements elicitation phase 
//                                         where our AI will ask questions to understand your database needs. This helps 
//                                         generate accurate SRS and schema.
//                                     </p>
//                                 </div>

//                                 {/* Submit Buttons */}
//                                 <div className="flex justify-end space-x-3 pt-4">
//                                     <Button
//                                         type="button"
//                                         variant="secondary"
//                                         onClick={() => navigate(-1)}
//                                     >
//                                         Cancel
//                                     </Button>
//                                     <Button
//                                         type="submit"
//                                         variant="primary"
//                                         isLoading={isLoading}
//                                         disabled={isLoading}
//                                     >
//                                         Create Project
//                                     </Button>
//                                 </div>
//                             </form>
//                         </Card>
//                     </div>
//                 </Container>
//             </div>
//         </PageTransition>
//     );
// };

// export default NewProject;