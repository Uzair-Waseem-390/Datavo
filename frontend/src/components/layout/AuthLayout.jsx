import React from 'react';

const AuthLayout = ({ title, subtitle, children }) => {
    return (
        <div className="min-h-screen bg-[#FAFAF9] flex">
            {/* Left Panel — Branding */}
            <div className="hidden lg:flex lg:w-[480px] xl:w-[520px] flex-col bg-[#0A0A0A] relative overflow-hidden flex-shrink-0">
                {/* Subtle grid texture */}
                <div
                    className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
                        backgroundSize: '40px 40px',
                    }}
                />

                {/* Glow accent */}
                <div className="absolute top-[-120px] left-[-120px] w-[480px] h-[480px] rounded-full bg-[#3B6FFF] opacity-[0.08] blur-[100px]" />
                <div className="absolute bottom-[-80px] right-[-80px] w-[320px] h-[320px] rounded-full bg-[#7C3AED] opacity-[0.07] blur-[80px]" />

                {/* Logo */}
                <div className="relative z-10 p-10">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
                            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                <rect x="1" y="1" width="7" height="7" rx="1.5" fill="#0A0A0A"/>
                                <rect x="10" y="1" width="7" height="7" rx="1.5" fill="#0A0A0A" opacity="0.4"/>
                                <rect x="1" y="10" width="7" height="7" rx="1.5" fill="#0A0A0A" opacity="0.4"/>
                                <rect x="10" y="10" width="7" height="7" rx="1.5" fill="#0A0A0A"/>
                            </svg>
                        </div>
                        <span className="text-white text-[15px] font-semibold tracking-[-0.01em]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                            Datavo
                        </span>
                    </div>
                </div>

                {/* Main copy */}
                <div className="relative z-10 flex-1 flex flex-col justify-center px-10 pb-16">
                    <div className="mb-10">
                        <div className="inline-flex items-center gap-2 bg-white/[0.06] border border-white/[0.08] rounded-full px-3.5 py-1.5 mb-8">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-white/60 text-xs font-medium tracking-wide" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                                AI Database Architect
                            </span>
                        </div>

                        <h1
                            className="text-[38px] xl:text-[44px] font-bold text-white leading-[1.1] tracking-[-0.03em] mb-5"
                            style={{ fontFamily: "'DM Sans', sans-serif" }}
                        >
                            From requirements<br />
                            <span className="text-white/30">to schema,</span><br />
                            in minutes.
                        </h1>

                        <p className="text-white/40 text-[15px] leading-relaxed max-w-[300px]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                            Describe your project. Datavo elicits requirements, generates your SRS, and produces production-ready database schemas.
                        </p>
                    </div>

                    {/* Feature list */}
                    <div className="space-y-3.5">
                        {[
                            'Structured requirement elicitation',
                            'Section-by-section SRS generation',
                            'Table-by-table schema generation',
                            'PostgreSQL, MySQL & SQLite export',
                        ].map((feature) => (
                            <div key={feature} className="flex items-center gap-3">
                                <div className="w-4 h-4 rounded-full bg-white/[0.08] border border-white/[0.12] flex items-center justify-center flex-shrink-0">
                                    <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                                        <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7"/>
                                    </svg>
                                </div>
                                <span className="text-white/40 text-[13px]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                                    {feature}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom quote */}
                <div className="relative z-10 px-10 pb-10">
                    <div className="border-t border-white/[0.06] pt-8">
                        <p className="text-white/25 text-[11px] leading-relaxed" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                            AI assists. Software controls. That's how you keep it cost-effective and reliable.
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Panel — Form */}
            <div className="flex-1 flex flex-col">
                {/* Mobile logo */}
                <div className="lg:hidden flex items-center gap-2.5 p-6 border-b border-[#E5E5E3]">
                    <div className="w-7 h-7 rounded-md bg-[#0A0A0A] flex items-center justify-center">
                        <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
                            <rect x="1" y="1" width="7" height="7" rx="1.5" fill="white"/>
                            <rect x="10" y="1" width="7" height="7" rx="1.5" fill="white" opacity="0.4"/>
                            <rect x="1" y="10" width="7" height="7" rx="1.5" fill="white" opacity="0.4"/>
                            <rect x="10" y="10" width="7" height="7" rx="1.5" fill="white"/>
                        </svg>
                    </div>
                    <span className="text-[#0A0A0A] text-[14px] font-semibold" style={{ fontFamily: "'DM Sans', sans-serif" }}>Datavo</span>
                </div>

                {/* Form area */}
                <div className="flex-1 flex items-center justify-center px-6 py-12">
                    <div className="w-full max-w-[400px]">
                        {/* Header */}
                        <div className="mb-8">
                            <h2
                                className="text-[26px] font-bold text-[#0A0A0A] tracking-[-0.02em] mb-1.5"
                                style={{ fontFamily: "'DM Sans', sans-serif" }}
                            >
                                {title}
                            </h2>
                            <p className="text-[#6B7280] text-[14px]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                                {subtitle}
                            </p>
                        </div>

                        {/* Content */}
                        <div>
                            {children}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 pb-8 text-center">
                    <p className="text-[#B0B0AA] text-[11px]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                        © 2025 Datavo. All rights reserved.
                    </p>
                </div>
            </div>

            {/* Google Font import via style tag */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
            `}</style>
        </div>
    );
};

export default AuthLayout;




// import React from 'react';
// import Container from './Container';
// import PageTransition from './PageTransition';

// const AuthLayout = ({ children, title, subtitle }) => {
//     return (
//         <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
//             <Container size="sm">
//                 <PageTransition>
//                     <div className="flex flex-col items-center justify-center min-h-screen py-12">
//                         {/* Logo/Brand */}
//                         <div className="mb-8 text-center">
//                             <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
//                                 Datavo
//                             </h1>
//                             <p className="text-sm text-gray-500 mt-2">
//                                 AI Database Architect
//                             </p>
//                         </div>

//                         {/* Auth Card */}
//                         <div className="w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
//                             <div className="px-8 py-6 bg-gradient-to-r from-blue-600 to-indigo-600">
//                                 <h2 className="text-2xl font-semibold text-white">{title}</h2>
//                                 {subtitle && (
//                                     <p className="text-blue-100 text-sm mt-1">{subtitle}</p>
//                                 )}
//                             </div>
//                             <div className="p-8">
//                                 {children}
//                             </div>
//                         </div>

//                         {/* Footer */}
//                         <p className="mt-8 text-sm text-gray-400">
//                             © 2024 Datavo. All rights reserved.
//                         </p>
//                     </div>
//                 </PageTransition>
//             </Container>
//         </div>
//     );
// };

// export default AuthLayout;