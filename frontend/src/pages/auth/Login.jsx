import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState('');

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');

        if (!validateForm()) return;

        setIsLoading(true);

        try {
            const result = await login(formData.email, formData.password);
            if (result.success) {
                navigate('/dashboard');
            } else {
                setApiError(result.error);
            }
        } catch (error) {
            setApiError('An unexpected error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in to continue building database schemas"
        >
            {apiError && (
                <div className="mb-5">
                    <Alert type="error" message={apiError} onClose={() => setApiError('')} />
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email */}
                <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    error={errors.email}
                    required
                />

                {/* Password */}
                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label
                            className="text-[13px] font-medium text-[#374151] tracking-[-0.005em]"
                            style={{ fontFamily: "'DM Sans', sans-serif" }}
                        >
                            Password <span className="text-[#EF4444]">*</span>
                        </label>
                        <Link
                            to="/forgot-password"
                            className="text-[12px] text-[#6B7280] hover:text-[#0A0A0A] transition-colors duration-150"
                            style={{ fontFamily: "'DM Sans', sans-serif" }}
                        >
                            Forgot password?
                        </Link>
                    </div>
                    <Input
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={handleChange}
                        error={errors.password}
                        required
                    />
                </div>

                {/* Divider */}
                <div className="pt-1">
                    {/* Submit Button */}
                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        isLoading={isLoading}
                        disabled={isLoading}
                        className="w-full"
                    >
                        Sign In
                    </Button>
                </div>

                {/* Separator */}
                <div className="relative py-1">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-[#E5E5E3]" />
                    </div>
                </div>

                {/* Register link */}
                <p
                    className="text-center text-[13px] text-[#6B7280]"
                    style={{ fontFamily: "'DM Sans', sans-serif" }}
                >
                    Don't have an account?{' '}
                    <Link
                        to="/register"
                        className="font-medium text-[#0A0A0A] hover:underline underline-offset-2"
                    >
                        Create account
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
};

export default Login;



// import React, { useState } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// import { useAuth } from '../../context/AuthContext';
// import AuthLayout from '../../components/layout/AuthLayout';
// import Input from '../../components/common/Input';
// import Button from '../../components/common/Button';
// import Alert from '../../components/common/Alert';

// const Login = () => {
//     const navigate = useNavigate();
//     const { login } = useAuth();

//     const [formData, setFormData] = useState({
//         email: '',
//         password: ''
//     });

//     const [errors, setErrors] = useState({});
//     const [isLoading, setIsLoading] = useState(false);
//     const [apiError, setApiError] = useState('');

//     const validateForm = () => {
//         const newErrors = {};

//         if (!formData.email) {
//             newErrors.email = 'Email is required';
//         } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
//             newErrors.email = 'Please enter a valid email';
//         }

//         if (!formData.password) {
//             newErrors.password = 'Password is required';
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
//             const result = await login(formData.email, formData.password);
//             if (result.success) {
//                 navigate('/dashboard');
//             } else {
//                 setApiError(result.error);
//             }
//         } catch (error) {
//             setApiError('An unexpected error occurred');
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     return (
//         <AuthLayout 
//             title="Welcome back" 
//             subtitle="Sign in to continue building database schemas"
//         >
//             {apiError && (
//                 <div className="mb-6">
//                     <Alert type="error" message={apiError} />
//                 </div>
//             )}

//             <form onSubmit={handleSubmit} className="space-y-6">
//                 {/* Email */}
//                 <Input
//                     label="Email Address"
//                     name="email"
//                     type="email"
//                     placeholder="you@example.com"
//                     value={formData.email}
//                     onChange={handleChange}
//                     error={errors.email}
//                     required
//                 />

//                 {/* Password */}
//                 <Input
//                     label="Password"
//                     name="password"
//                     type="password"
//                     placeholder="••••••••"
//                     value={formData.password}
//                     onChange={handleChange}
//                     error={errors.password}
//                     required
//                 />

//                 {/* Forgot Password Link */}
//                 <div className="flex justify-end">
//                     <Link 
//                         to="/forgot-password" 
//                         className="text-sm text-blue-600 hover:text-blue-500"
//                     >
//                         Forgot password?
//                     </Link>
//                 </div>

//                 {/* Submit Button */}
//                 <Button
//                     type="submit"
//                     variant="primary"
//                     size="lg"
//                     isLoading={isLoading}
//                     disabled={isLoading}
//                     className="w-full"
//                 >
//                     Sign In
//                 </Button>

//                 {/* Register Link */}
//                 <p className="text-center text-sm text-gray-600">
//                     Don't have an account?{' '}
//                     <Link 
//                         to="/register" 
//                         className="font-medium text-blue-600 hover:text-blue-500"
//                     >
//                         Create account
//                     </Link>
//                 </p>
//             </form>
//         </AuthLayout>
//     );
// };

// export default Login;