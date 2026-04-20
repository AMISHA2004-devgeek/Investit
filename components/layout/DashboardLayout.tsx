'use client'
import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { UserButton, useUser } from '@clerk/nextjs'
import Link from 'next/link'
import {
  LayoutDashboard, TrendingUp, MessageSquare, Bell,
  Briefcase, Mail, ChevronRight, Zap
} from 'lucide-react'

interface Notification {
  id: number
  type: string
  title: string
  body: string
  org_id?: string
  read: number
  created_at: number
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useUser()
  const pathname = usePathname()
  const router = useRouter()
  const role = user?.publicMetadata?.role as string
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [showNotifs, setShowNotifs] = useState(false)
  const [unread, setUnread] = useState(0)

  const founderNav = [
    { href: '/founder/dashboard', icon: LayoutDashboard, label: 'Overview' },
    { href: '/founder/invest', icon: TrendingUp, label: "Let's Invest" },
    { href: '/founder/deals', icon: Briefcase, label: 'Past Deals' },
  ]
  const investorNav = [
    { href: '/investor/dashboard', icon: LayoutDashboard, label: 'Overview' },
    { href: '/investor/invites', icon: Mail, label: 'Invites' },
    { href: '/investor/workspaces', icon: MessageSquare, label: 'Workspaces' },
  ]
  const nav = role === 'founder' ? founderNav : investorNav

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 10000)
    return () => clearInterval(interval)
  }, [])

  async function fetchNotifications() {
    try {
      const res = await fetch('/api/notifications')
      const data = await res.json()
      setNotifications(data.notifications || [])
      setUnread((data.notifications || []).filter((n: Notification) => !n.read).length)
    } catch {}
  }

  async function markRead(id: number) {
    await fetch('/api/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchNotifications()
  }

  async function handleNotifClick(notif: Notification) {
    await markRead(notif.id)
    if (notif.org_id) {
      router.push(role === 'investor' ? `/investor/chat/${notif.org_id}` : `/founder/deals`)
    }
    setShowNotifs(false)
  }

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside className="w-64 flex flex-col border-r py-6 px-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <Link href="/" className="flex items-center gap-2 mb-10 px-2">
          <img src="/logo1.png" alt="InvestIt" className="w-8 h-8 rounded-lg object-contain" />
<span className="font-display text-xl font-semibold text-white">InvestIt</span></Link>

        <div className="mb-4 px-2">
          <span className="text-xs font-medium uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            {role === 'founder' ? 'Founder' : 'Investor'}
          </span>
        </div>

        <nav className="flex-1 space-y-1">
          {nav.map(({ href, icon: Icon, label }) => {
            const active = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link key={href} href={href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group"
                style={{
                  background: active ? 'rgba(20,184,166,0.12)' : 'transparent',
                  color: active ? 'var(--brand-light)' : 'var(--text-muted)',
                  borderLeft: active ? '2px solid var(--brand)' : '2px solid transparent',
                }}
              >
                <Icon size={16} />
                <span>{label}</span>
                {active && <ChevronRight size={14} className="ml-auto" />}
              </Link>
            )
          })}
        </nav>

        {/* User */}
        <div className="flex items-center gap-3 px-2 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
          <UserButton afterSignOutUrl="/sign-in" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{user?.emailAddresses[0]?.emailAddress}</p>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="flex items-center justify-end gap-4 px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="relative p-2 rounded-lg transition-colors hover:bg-white/5"
            >
              <Bell size={20} style={{ color: 'var(--text-muted)' }} />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center animate-pulse-dot"
                  style={{ background: 'var(--brand)', color: 'white' }}>
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 top-12 w-80 rounded-xl border shadow-2xl z-50 overflow-hidden"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
                  <span className="font-medium text-sm text-white">Notifications</span>
                  {unread > 0 && <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(20,184,166,0.2)', color: 'var(--brand-light)' }}>{unread} new</span>}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>No notifications yet</div>
                  ) : notifications.map(n => (
                    <button key={n.id} onClick={() => handleNotifClick(n)}
                      className="w-full text-left px-4 py-3 border-b hover:bg-white/5 transition-colors"
                      style={{ borderColor: 'var(--border)', background: n.read ? 'transparent' : 'rgba(20,184,166,0.05)' }}>
                      <div className="flex items-start gap-2">
                        {!n.read && <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: 'var(--brand)' }} />}
                        <div>
                          <p className="text-sm font-medium text-white">{n.title}</p>
                          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{n.body}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
