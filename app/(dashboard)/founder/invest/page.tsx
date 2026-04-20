'use client'
import { useState } from 'react'
import {
  X,
  Send,
  Loader2,
  CheckCircle,
  Landmark,
  HeartPulse,
  GraduationCap,
  Cloud,
  ShoppingCart,
  Brain,
  Leaf,
  Boxes
} from 'lucide-react'

const BUSINESS_CARDS = [
  {
    id: 1,
    title: 'FinTech',
    description: 'Banking, Payments, Lending, InsurTech',
    icon: Landmark,
  },
  {
    id: 2,
    title: 'HealthTech',
    description: 'Digital Health, MedTech, BioTech',
    icon: HeartPulse,
  },
  {
    id: 3,
    title: 'EdTech',
    description: 'Online Learning, SkillTech, LMS',
    icon: GraduationCap,
  },
  {
    id: 4,
    title: 'SaaS / Enterprise',
    description: 'B2B SaaS, DevTools, ERP, AI tools',
    icon: Cloud,
  },
  {
    id: 5,
    title: 'E-commerce',
    description: 'Marketplaces, D2C, Retail Tech',
    icon: ShoppingCart,
  },
  {
    id: 6,
    title: 'AI / DeepTech',
    description: 'AI, ML, Robotics, Quantum',
    icon: Brain,
  },
  {
    id: 7,
    title: 'CleanTech',
    description: 'Climate Tech, Sustainability, Energy',
    icon: Leaf,
  },
  {
    id: 8,
    title: 'Web3 / Blockchain',
    description: 'DeFi, NFTs, DAOs, Infrastructure',
    icon: Boxes,
  },
]

export default function InvestPage() {
  const [selected, setSelected] = useState<typeof BUSINESS_CARDS[0] | null>(null)
  const [form, setForm] = useState({
    startupName: '',
    investorEmail: '',
    description: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  function openModal(card: typeof BUSINESS_CARDS[0]) {
    setSelected(card)
    setForm({
      startupName: '',
      investorEmail: 'investor@example.com',
      description: ''
    })
    setSuccess(false)
    setError('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.startupName || !form.investorEmail || !form.description) {
      setError('Please fill all fields.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/org', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')

      setSuccess(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-semibold text-white">
          Let's Invest
        </h1>
        <p style={{ color: 'var(--text-muted)' }} className="mt-1">
          Choose a line of business to pitch your startup to.
        </p>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {BUSINESS_CARDS.map((card, i) => (
          <button
            key={card.id}
            onClick={() => openModal(card)}
            className="card p-5 text-left hover:glow transition-all duration-300 group relative overflow-hidden animate-slide-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div
              className="absolute top-0 right-0 w-24 h-24 rounded-full -translate-y-8 translate-x-8 opacity-10 group-hover:opacity-20"
              style={{ background: 'var(--brand)' }}
            />

            {/* ICON */}
            <div
              className="w-10 h-10 flex items-center justify-center rounded-full mb-3"
              style={{ background: 'rgba(20,184,166,0.1)' }}
            >
              <card.icon size={20} style={{ color: 'var(--brand)' }} />
            </div>

            {/* TEXT */}
            <h3 className="font-medium text-white text-sm">
              {card.title}
            </h3>

            <p
              className="text-xs mt-2"
              style={{ color: 'var(--text-muted)' }}
            >
              {card.description}
            </p>
          </button>
        ))}
      </div>

      {/* MODAL */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(6px)'
          }}
        >
          <div className="card w-full max-w-md p-6 animate-slide-up relative">
            <button
              onClick={() => setSelected(null)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-white/10"
            >
              <X size={18} style={{ color: 'var(--text-muted)' }} />
            </button>

            {success ? (
              <div className="py-8 text-center">
                <CheckCircle
                  size={48}
                  className="mx-auto mb-4"
                  style={{ color: 'var(--brand)' }}
                />
                <h3 className="text-xl font-semibold text-white mb-2">
                  Deal Sent!
                </h3>
                <p
                  style={{ color: 'var(--text-muted)' }}
                  className="text-sm mb-6"
                >
                  Your deal room has been created.
                </p>

                <button
                  onClick={() => setSelected(null)}
                  className="px-5 py-2 rounded-lg text-sm text-white"
                  style={{ background: 'var(--brand)' }}
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <selected.icon size={24} style={{ color: 'var(--brand)' }} />
                  <div>
                    <h3 className="text-white">
                      Pitch in {selected.title}
                    </h3>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <input
                    type="text"
                    placeholder="Startup Name"
                    value={form.startupName}
                    onChange={(e) =>
                      setForm({ ...form, startupName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg text-white"
                    style={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)'
                    }}
                  />

                  <input
                    type="email"
                    placeholder="Investor Email"
                    value={form.investorEmail}
                    onChange={(e) =>
                      setForm({ ...form, investorEmail: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg text-white"
                    style={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)'
                    }}
                  />

                  <textarea
                    placeholder="Describe your startup..."
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg text-white"
                    rows={4}
                    style={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)'
                    }}
                  />

                  {error && (
                    <p className="text-xs text-red-400">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-white"
                    style={{
                      background: loading
                        ? 'var(--border)'
                        : 'var(--brand)'
                    }}
                  >
                    {loading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                    {loading ? 'Creating...' : 'Send Invite'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}