import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import LiveChat from '@/components/chat/LiveChat'

export default async function InvestorChatPage({ params }: { params: { orgId: string } }) {
  const { userId } = auth()
  const { orgId } = params

  let deal: any = null
  try {
    const rows = await db.execute({
      sql: "SELECT * FROM deals WHERE org_id = ? AND (investor_id = ? OR status = 'active') LIMIT 1",
      args: [orgId, userId!],
    })
    deal = rows.rows[0]
  } catch {}

  if (!deal) redirect('/investor/workspaces')

  return (
    <div className="h-full animate-fade-in">
      <LiveChat orgId={orgId} dealName={deal.startup_name} />
    </div>
  )
}
