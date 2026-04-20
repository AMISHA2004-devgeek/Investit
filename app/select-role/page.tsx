'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function SelectRolePage() {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function selectRole(role: 'founder' | 'investor') {
    setLoading(role)
    await fetch('/api/set-role', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    })
    router.push(role === 'founder' ? '/founder/dashboard' : '/investor/dashboard')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-lg animate-fade-in">
        <div className="text-center mb-12">
          <h1 className="font-display text-5xl font-semibold text-white mb-3">
            Welcome to <span style={{ color: 'var(--brand-light)' }}>InvestIt</span>
          </h1>
          <p style={{ color: 'var(--text-muted)' }} className="text-lg">How will you use the platform?</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Founder card */}
          <button
            onClick={() => selectRole('founder')}
            disabled={!!loading}
            className="card p-8 text-left hover:glow transition-all duration-300 group relative overflow-hidden"
            style={{ borderColor: loading === 'founder' ? 'var(--brand)' : undefined }}
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: 'radial-gradient(circle at 50% 0%, rgba(20,184,166,0.08), transparent 70%)' }} />
            <div className="text-4xl mb-4">🚀</div>
            <h2 className="font-display text-2xl font-semibold text-white mb-2">Founder</h2>
            <p style={{ color: 'var(--text-muted)' }} className="text-sm leading-relaxed">
              Pitch your startup, invite investors, and close deals with AI assistance.
            </p>
            {loading === 'founder' && (
              <div className="mt-4 text-xs" style={{ color: 'var(--brand)' }}>Setting up...</div>
            )}
          </button>

          {/* Investor card */}
          <button
            onClick={() => selectRole('investor')}
            disabled={!!loading}
            className="card p-8 text-left hover:glow transition-all duration-300 group relative overflow-hidden"
            style={{ borderColor: loading === 'investor' ? 'var(--accent)' : undefined }}
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: 'radial-gradient(circle at 50% 0%, rgba(240,171,252,0.06), transparent 70%)' }} />
            <div className="text-4xl mb-4">💼</div>
            <h2 className="font-display text-2xl font-semibold text-white mb-2">Investor</h2>
            <p style={{ color: 'var(--text-muted)' }} className="text-sm leading-relaxed">
              Discover promising startups, review deals, and engage in AI-powered due diligence.
            </p>
            {loading === 'investor' && (
              <div className="mt-4 text-xs" style={{ color: 'var(--accent)' }}>Setting up...</div>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
