import { auth, currentUser } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import Link from 'next/link'
import { MessageSquare, ArrowRight } from 'lucide-react'

export default async function WorkspacesPage() {
  const { userId } = auth()
  const user = await currentUser()
  const email = user?.emailAddresses[0]?.emailAddress

  let deals: any[] = []
  try {
    const rows = await db.execute({
      sql: "SELECT * FROM deals WHERE (investor_email = ? OR investor_id = ?) AND status = 'active' ORDER BY created_at DESC",
      args: [email!, userId!],
    })
    deals = rows.rows as any[]
  } catch {}

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-semibold text-white">Workspaces</h1>
        <p style={{ color: 'var(--text-muted)' }} className="mt-1">Your active deal room chats.</p>
      </div>

      {deals.length === 0 ? (
        <div className="card py-20 text-center">
          <MessageSquare size={40} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <p className="text-white mb-2">No active workspaces</p>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Accept an invite to join a deal room</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {deals.map((deal: any) => (
            <Link key={deal.id} href={`/investor/chat/${deal.org_id}`}
              className="card p-5 hover:glow transition-all duration-300 group block"
              style={{ borderColor: 'rgba(20,184,166,0.2)' }}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                  style={{ background: 'var(--surface-2)' }}>🤝</div>
                <div className="w-2 h-2 rounded-full animate-pulse-dot" style={{ background: 'var(--brand)' }} />
              </div>
              <h3 className="font-medium text-white mb-1">{deal.startup_name}</h3>
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{deal.description}</p>
              <div className="flex items-center gap-1 mt-4 text-xs" style={{ color: 'var(--brand-light)' }}>
                <MessageSquare size={12} />
                Open Chat
                <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
