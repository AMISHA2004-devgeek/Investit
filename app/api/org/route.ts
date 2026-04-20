import { auth, clerkClient } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: Request) {
  const { userId } = auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { startupName, investorEmail, description } = await req.json()
  if (!startupName || !investorEmail || !description) {
    return NextResponse.json({ error: 'Please fill in all fields.' }, { status: 400 })
  }

  // Block founder from inviting themselves
  const client = await clerkClient()
  const currentUser = await client.users.getUser(userId)
  const founderEmails = currentUser.emailAddresses.map(e => e.emailAddress.toLowerCase())
  if (founderEmails.includes(investorEmail.toLowerCase())) {
    return NextResponse.json({ error: 'You cannot invite yourself. Use a different email.' }, { status: 400 })
  }

  try {
    // 1. Create Clerk org
    const org = await client.organizations.createOrganization({
      name: startupName,
      createdBy: userId,
    })

    // 2. Send Clerk org invite
    try {
      await client.organizations.createOrganizationInvitation({
        organizationId: org.id,
        inviterUserId: userId,
        emailAddress: investorEmail,
        role: 'org:member',
        redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/investor/invites`,
      })
    } catch (e: any) {
      console.log('Clerk invite warning:', e?.errors?.[0]?.message || e)
    }

    // 3. Save deal to DB
    await db.execute({
      sql: `INSERT INTO deals (org_id, startup_name, description, founder_id, investor_email, status)
            VALUES (?, ?, ?, ?, ?, 'pending')`,
      args: [org.id, startupName, description, userId, investorEmail],
    })

    // 4. Send email via Resend
    try {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
        to: investorEmail,
        subject: `🚀 You've been invited to review ${startupName}`,
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
            <h2 style="color: #14b8a6;">InvestIt Deal Invite</h2>
            <p>You've received a startup pitch for <strong>${startupName}</strong>.</p>
            <blockquote style="border-left: 3px solid #14b8a6; padding-left: 16px; color: #555;">${description}</blockquote>
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/investor/invites"
               style="display: inline-block; background: #14b8a6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 16px;">
              Review Invite
            </a>
          </div>
        `,
      })
    } catch (e) {
      console.log('Email warning:', e)
    }

    // 5. Notify investor if they already have an account
    try {
      const users = await client.users.getUserList({ emailAddress: [investorEmail] })
      if (users.data.length > 0) {
        const investorId = users.data[0].id
        await db.execute({
          sql: `INSERT INTO notifications (user_id, type, title, body, org_id) VALUES (?, 'invite', ?, ?, ?)`,
          args: [investorId, `New pitch: ${startupName}`, `You've been invited to review ${startupName}`, org.id],
        })
      }
    } catch (e) {
      console.log('Notification warning:', e)
    }

    return NextResponse.json({ ok: true, orgId: org.id })
  } catch (err: any) {
    console.error('Org creation error:', err)
    return NextResponse.json({ error: err.message || 'Failed to create org' }, { status: 500 })
  }
}