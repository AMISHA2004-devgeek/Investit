'use client'
import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { CheckCircle, XCircle, Loader2, Mail } from 'lucide-react'

interface Deal {
  id: number
  startup_name: string
  description: string
  founder_id: string
  investor_email: string
  org_id: string
  status: string
  created_at: number
}

export default function InvitesPage() {
  const { user } = useUser()
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [actioning, setActioning] = useState<number | null>(null)

  useEffect(() => { fetchInvites() }, [])

  async function fetchInvites() {
    const res = await fetch('/api/invite')
    const data = await res.json()
    setDeals(data.deals || [])
    setLoading(false)
  }

  async function handleAction(dealId: number, action: 'accept' | 'decline') {
    setActioning(dealId)
    await fetch('/api/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealId, action }),
    })
    await fetchInvites()
    setActioning(null)
  }

  const pending = deals.filter(d => d.status === 'pending')
  const past = deals.filter(d => d.status !== 'pending')

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-semibold text-white">Invites</h1>
        <p style={{ color: 'var(--text-muted)' }} className="mt-1">Startup pitches sent to you.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin" style={{ color: 'var(--brand)' }} />
        </div>
      ) : (
        <>
          {/* Pending */}
          <div>
            <h2 className="text-sm font-medium uppercase tracking-widest mb-4" style={{ color: 'var(--text-muted)' }}>
              Pending ({pending.length})
            </h2>
            {pending.length === 0 ? (
              <div className="card py-12 text-center">
                <Mail size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No pending invites</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pending.map(deal => (
                  <div key={deal.id} className="card p-5" style={{ borderLeft: '3px solid var(--accent)' }}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">🚀</span>
                          <h3 className="font-medium text-white">{deal.startup_name}</h3>
                        </div>
                        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{deal.description}</p>
                        <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                          {new Date(deal.created_at * 1000).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => handleAction(deal.id, 'decline')}
                          disabled={actioning === deal.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all"
                          style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
                          {actioning === deal.id ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                          Decline
                        </button>
                        <button
                          onClick={() => handleAction(deal.id, 'accept')}
                          disabled={actioning === deal.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-white transition-all"
                          style={{ background: 'var(--brand)' }}>
                          {actioning === deal.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                          Accept
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Past */}
          {past.length > 0 && (
            <div>
              <h2 className="text-sm font-medium uppercase tracking-widest mb-4" style={{ color: 'var(--text-muted)' }}>
                Past ({past.length})
              </h2>
              <div className="space-y-2">
                {past.map(deal => (
                  <div key={deal.id} className="card p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white text-sm">{deal.startup_name}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{new Date(deal.created_at * 1000).toLocaleDateString()}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: deal.status === 'active' ? 'rgba(20,184,166,0.15)' : 'rgba(239,68,68,0.1)',
                        color: deal.status === 'active' ? 'var(--brand-light)' : '#f87171',
                      }}>
                      {deal.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
