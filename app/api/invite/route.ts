import { auth, currentUser, clerkClient } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: list deals for investor
export async function GET() {
  const { userId } = auth()
  const user = await currentUser()
  const email = user?.emailAddresses[0]?.emailAddress
  if (!userId || !email) return NextResponse.json({ deals: [] })

  try {
    const rows = await db.execute({
      sql: 'SELECT * FROM deals WHERE investor_email = ? OR investor_id = ? ORDER BY created_at DESC',
      args: [email, userId],
    })
    return NextResponse.json({ deals: rows.rows })
  } catch {
    return NextResponse.json({ deals: [] })
  }
}

// POST: accept or decline
export async function POST(req: Request) {
  const { userId } = auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { dealId, action } = await req.json()

  try {
    const rows = await db.execute({ sql: 'SELECT * FROM deals WHERE id = ?', args: [dealId] })
    const deal = rows.rows[0] as any
    if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 })

    if (action === 'accept') {
      // Add investor to Clerk org
      try {
        await clerkClient.organizations.createOrganizationMembership({
          organizationId: deal.org_id,
          userId,
          role: 'org:member',
        })
      } catch (e) { console.log('Clerk membership warning:', e) }

      await db.execute({
        sql: "UPDATE deals SET status = 'active', investor_id = ? WHERE id = ?",
        args: [userId, dealId],
      })

      // Notify founder
      await db.execute({
        sql: `INSERT INTO notifications (user_id, type, title, body, org_id)
              VALUES (?, 'deal_accepted', ?, ?, ?)`,
        args: [deal.founder_id, `${deal.startup_name} deal accepted!`, 'The investor has accepted your pitch. Chat is live!', deal.org_id],
      })
    } else {
      await db.execute({
        sql: "UPDATE deals SET status = 'declined' WHERE id = ?",
        args: [dealId],
      })
    }

    return NextResponse.json({ ok: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
