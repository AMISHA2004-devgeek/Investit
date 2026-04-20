import { auth, currentUser } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import Link from 'next/link'
import { TrendingUp, DollarSign, Users, ArrowRight } from 'lucide-react'

export default async function FounderDashboard() {
  const { userId } = auth()
  const user = await currentUser()

  let deals: any[] = []
  let stats = { total: 0, active: 0, pending: 0 }
  try {
    const rows = await db.execute({
      sql: 'SELECT * FROM deals WHERE founder_id = ? ORDER BY created_at DESC LIMIT 5',
      args: [userId!],
    })
    deals = rows.rows as any[]
    stats.total = deals.length
    stats.active = deals.filter(d => d.status === 'active').length
    stats.pending = deals.filter(d => d.status === 'pending').length
  } catch {}

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-semibold text-white">
          Good to see you, {user?.firstName} 
        </h1>
        <p style={{ color: 'var(--text-muted)' }} className="mt-1">Here's your investment activity at a glance.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Deals', value: stats.total, icon: DollarSign, color: 'var(--brand)' },
          { label: 'Active Chats', value: stats.active, icon: Users, color: '#67e8f9' },
          { label: 'Pending Invites', value: stats.pending, icon: TrendingUp, color: 'var(--accent)' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{label}</span>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}22` }}>
                <Icon size={16} style={{ color }} />
              </div>
            </div>
            <p className="font-display text-4xl font-semibold text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* Recent Deals */}
      <div className="card">
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-medium text-white">Recent Investments</h2>
          <Link href="/founder/deals" className="text-sm flex items-center gap-1 hover:text-white transition-colors"
            style={{ color: 'var(--brand-light)' }}>
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {deals.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-lg mb-2 text-white">No deals yet</p>
            <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>Start by pitching your startup to investors</p>
            <Link href="/founder/invest"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white transition-all"
              style={{ background: 'var(--brand)' }}>
              Let's Invest <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {deals.map((deal: any) => (
              <div key={deal.id} className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="font-medium text-white">{deal.startup_name}</p>
                  <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{deal.investor_email}</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full font-medium"
                  style={{
                    background: deal.status === 'active' ? 'rgba(20,184,166,0.15)' : 'rgba(107,143,126,0.15)',
                    color: deal.status === 'active' ? 'var(--brand-light)' : 'var(--text-muted)',
                  }}>
                  {deal.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Action */}
      <Link href="/founder/invest"
        className="card flex items-center justify-between p-5 hover:glow transition-all duration-300 group"
        style={{ borderColor: 'rgba(20,184,166,0.3)' }}>
        <div>
          <p className="font-medium text-white">Ready to pitch a new startup?</p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Browse investors and send deal invites</p>
        </div>
        <ArrowRight size={20} style={{ color: 'var(--brand)' }}
          className="group-hover:translate-x-1 transition-transform" />
      </Link>
    </div>
  )
}
