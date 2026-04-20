import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import Link from 'next/link'
import { MessageSquare, Clock, CheckCircle, XCircle } from 'lucide-react'

export default async function DealsPage() {
  const { userId } = auth()
  let deals: any[] = []
  try {
    const rows = await db.execute({
      sql: 'SELECT * FROM deals WHERE founder_id = ? ORDER BY created_at DESC',
      args: [userId!],
    })
    deals = rows.rows as any[]
  } catch {}

  const statusIcon: Record<string, React.ReactNode> = {
    pending: <Clock size={14} className="text-yellow-400" />,
    active: <CheckCircle size={14} style={{ color: 'var(--brand)' }} />,
    closed: <XCircle size={14} className="text-red-400" />,
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-semibold text-white">Past Deals</h1>
        <p style={{ color: 'var(--text-muted)' }} className="mt-1">All your startup pitches and live deal rooms.</p>
      </div>

      {deals.length === 0 ? (
        <div className="card py-20 text-center">
          <p className="text-white mb-2">No deals yet</p>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>Head to Let's Invest to pitch your first startup</p>
          <Link href="/founder/invest" className="px-4 py-2 rounded-lg text-sm font-medium text-white"
            style={{ background: 'var(--brand)' }}>Get Started</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {deals.map((deal: any) => (
            <div key={deal.id} className="card p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
                style={{ background: 'var(--surface-2)' }}>
                🚀
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-white">{deal.startup_name}</p>
                  <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                    style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
                    {statusIcon[deal.status]}
                    {deal.status}
                  </span>
                </div>
                <p className="text-sm mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                  {deal.investor_email} · {new Date(deal.created_at * 1000).toLocaleDateString()}
                </p>
                <p className="text-xs mt-1 truncate" style={{ color: 'var(--text-muted)' }}>{deal.description}</p>
              </div>
              {deal.status === 'active' && deal.org_id && (
                <Link href={`/founder/chat/${deal.org_id}`}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white shrink-0 transition-all hover:opacity-90"
                  style={{ background: 'var(--brand)' }}>
                  <MessageSquare size={14} />
                  Live Chat
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
