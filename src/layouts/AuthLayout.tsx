// ── Auth Layout ───────────────────────────────────────────────────────────────
import React from 'react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex">
      {/* Left branding panel — hidden on mobile */}
      <div
        className="hidden lg:flex lg:w-[45%] xl:w-[40%] flex-col justify-between p-12 relative overflow-hidden"
        style={{ backgroundColor: '#063737' }}
      >
        {/* Subtle background circles */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #E8C9CF 0%, transparent 70%)' }} />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #808000 0%, transparent 70%)' }} />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: '#A25524' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </svg>
          </div>
          <span className="text-xl font-bold text-white tracking-tight">
            FinWise <span style={{ color: '#E8C9CF' }}>AI</span>
          </span>
        </div>

        {/* Tagline */}
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-white leading-snug mb-4">
            Your smarter<br />financial companion.
          </h2>
          <p style={{ color: '#A8C8C8' }} className="text-sm leading-relaxed max-w-xs">
            Track spending, manage loans, discover scholarships, and get AI-powered
            financial guidance — all in one place.
          </p>

          {/* Feature bullets */}
          <div className="mt-8 space-y-3">
            {[
              { emoji: '📊', text: 'Smart budget management' },
              { emoji: '🎓', text: 'Education loan tracking' },
              { emoji: '🏆', text: 'Scholarship discovery' },
              { emoji: '🤖', text: 'AI financial copilot' },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3">
                <span className="text-base">{f.emoji}</span>
                <span className="text-sm" style={{ color: '#A8C8C8' }}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom note */}
        <p className="text-xs relative z-10" style={{ color: '#5A8080' }}>
          Built for students. Trusted for financial clarity.
        </p>
      </div>

      {/* Right auth form panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-[#F8F4F0] dark:bg-[#052E2E]">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#A25524' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                <polyline points="16 7 22 7 22 13" />
              </svg>
            </div>
            <span className="text-lg font-bold" style={{ color: '#063737' }}>
              FinWise AI
            </span>
          </div>

          {/* Card */}
          <div className="bg-white dark:bg-[#0A4D4D] rounded-2xl shadow-modal p-8 border border-[#EDE8E3] dark:border-[#0D5F5F]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
