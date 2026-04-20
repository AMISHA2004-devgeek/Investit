import { auth, currentUser } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import Link from 'next/link'
import { Mail, MessageSquare, ArrowRight } from 'lucide-react'

export default async function InvestorDashboard() {
  const { userId } = auth()
  const user = await currentUser()
  const email = user?.emailAddresses[0]?.emailAddress

  let pendingInvites = 0
  let activeChats = 0
  try {
    const invites = await db.execute({
      sql: "SELECT COUNT(*) as c FROM deals WHERE investor_email = ? AND status = 'pending'",
      args: [email!],
    })
    pendingInvites = Number((invites.rows[0] as any)?.c ?? 0)

    const chats = await db.execute({
      sql: "SELECT COUNT(*) as c FROM deals WHERE (investor_email = ? OR investor_id = ?) AND status = 'active'",
      args: [email!, userId!],
    })
    activeChats = Number((chats.rows[0] as any)?.c ?? 0)
  } catch {}

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-semibold text-white">
          Hello, {user?.firstName} 👋
        </h1>
        <p style={{ color: 'var(--text-muted)' }} className="mt-1">Your investment pipeline overview.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Pending Invites</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(240,171,252,0.15)' }}>
              <Mail size={16} style={{ color: 'var(--accent)' }} />
            </div>
          </div>
          <p className="font-display text-4xl font-semibold text-white">{pendingInvites}</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Active Deal Rooms</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(20,184,166,0.15)' }}>
              <MessageSquare size={16} style={{ color: 'var(--brand)' }} />
            </div>
          </div>
          <p className="font-display text-4xl font-semibold text-white">{activeChats}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Link href="/investor/invites"
          className="card p-5 flex items-center justify-between hover:glow transition-all group"
          style={{ borderColor: 'rgba(240,171,252,0.2)' }}>
          <div>
            <p className="font-medium text-white">Review Invites</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Accept or decline startup pitches</p>
          </div>
          <ArrowRight size={18} style={{ color: 'var(--accent)' }} className="group-hover:translate-x-1 transition-transform" />
        </Link>
        <Link href="/investor/workspaces"
          className="card p-5 flex items-center justify-between hover:glow transition-all group"
          style={{ borderColor: 'rgba(20,184,166,0.2)' }}>
          <div>
            <p className="font-medium text-white">My Workspaces</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Join active deal room chats</p>
          </div>
          <ArrowRight size={18} style={{ color: 'var(--brand)' }} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  )
}
