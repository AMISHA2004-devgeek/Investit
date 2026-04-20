import { auth, currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { pusherServer } from '@/lib/pusher'
import { AGENTS, AgentType } from '@/lib/agents'
import Groq from 'groq-sdk'
const openai = new Groq({ apiKey: process.env.GROQ_API_KEY })
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const orgId = searchParams.get('orgId')
  if (!orgId) return NextResponse.json({ messages: [] })
  try {
    const rows = await db.execute({
      sql: 'SELECT * FROM messages WHERE org_id = ? ORDER BY created_at ASC LIMIT 100',
      args: [orgId],
    })
    return NextResponse.json({ messages: rows.rows })
  } catch {
    return NextResponse.json({ messages: [] })
  }
}

export async function POST(req: Request) {
  const { userId } = auth()
  const user = await currentUser()
  if (!userId || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { orgId, content } = await req.json()
  if (!orgId || !content) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  const role = (user.publicMetadata?.role as string) || 'user'
  const name = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.emailAddresses[0]?.emailAddress || 'User'

  try {
    // Save user message
    await db.execute({
      sql: `INSERT INTO messages (org_id, sender_id, sender_name, sender_role, content, is_agent)
            VALUES (?, ?, ?, ?, ?, 0)`,
      args: [orgId, userId, name, role, content],
    })

    await pusherServer.trigger(`chat-${orgId}`, 'message', {
      sender_id: userId,
      sender_name: name,
      sender_role: role,
      content,
      is_agent: false,
      created_at: Math.floor(Date.now() / 1000),
    })

    // Detect slash command first, then keyword fallback
    const agentType = detectAgentFromMessage(content)

    if (agentType) {
      const agent = AGENTS[agentType]

      // Broadcast typing indicator
      await pusherServer.trigger(`chat-${orgId}`, 'agent-typing', { agent: agent.name })

      // Get last 10 messages for context
      const recent = await db.execute({
        sql: 'SELECT content, sender_role, sender_name, is_agent, agent_type FROM messages WHERE org_id = ? ORDER BY created_at DESC LIMIT 10',
        args: [orgId],
      })

      const context = (recent.rows as any[]).reverse().map(m => {
        if (m.is_agent) return `[${m.agent_type} agent]: ${m.content}`
        return `[${m.sender_role} - ${m.sender_name}]: ${m.content}`
      }).join('\n')

      // Strip slash command from message for cleaner prompt
      const cleanMessage = content.replace(/^\/(negotiate|financial|document|risk|memory)\s*/i, '').trim()

      const completion = await openai.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'system',
            content: `${agent.systemPrompt}

You are inside a live investment deal chat between a FOUNDER and an INVESTOR.
The conversation context is below. Respond naturally to what was just said.
Be concise (2-4 sentences). Sound like a real expert, not a bot.
Never say "As an AI" or "I am an agent". Just answer directly.`
          },
          {
            role: 'user',
            content: `Conversation so far:\n${context}\n\n${cleanMessage ? `The user is specifically asking: "${cleanMessage}"` : 'Respond to the last message in the conversation based on your role.'}`
          }
        ],
        max_tokens: 200,
        temperature: 0.7,
      })

      const agentReply = completion.choices[0]?.message?.content?.trim() || 'I can help with that — could you give me more details?'

      await db.execute({
        sql: `INSERT INTO messages (org_id, sender_id, sender_name, sender_role, content, is_agent, agent_type)
              VALUES (?, 'agent', ?, 'agent', ?, 1, ?)`,
        args: [orgId, agent.name, agentReply, agentType],
      })

      await pusherServer.trigger(`chat-${orgId}`, 'message', {
        sender_id: 'agent',
        sender_name: agent.name,
        sender_role: 'agent',
        content: agentReply,
        is_agent: true,
        agent_type: agentType,
        created_at: Math.floor(Date.now() / 1000),
      })

      // Update summary async
      updateSummary(orgId, context).catch(console.error)
    }

    return NextResponse.json({ ok: true })
  } catch (err: any) {
    console.error('Chat error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

function detectAgentFromMessage(message: string): AgentType | null {
  const lower = message.toLowerCase().trim()

  // Explicit slash commands take priority
  if (lower.startsWith('/negotiate')) return 'negotiation'
  if (lower.startsWith('/financial')) return 'financial'
  if (lower.startsWith('/document')) return 'document'
  if (lower.startsWith('/risk')) return 'bias_risk'
  if (lower.startsWith('/memory')) return 'context_memory'

  // Keyword auto-detection
  const keywords: Record<AgentType, string[]> = {
    negotiation: ['equity', 'stake', 'valuation', 'negotiate', 'deal', 'offer', 'term', 'percentage', 'share', 'dilut'],
    financial: ['revenue', 'mrr', 'arr', 'profit', 'burn', 'runway', 'roi', 'money', 'fund', 'raise', 'capital', 'cost', 'salary', 'budget'],
    document: ['contract', 'term sheet', 'safe', 'agreement', 'clause', 'legal', 'sign', 'document', 'convertible', 'note'],
    bias_risk: ['risk', 'concern', 'problem', 'issue', 'red flag', 'danger', 'worry', 'fail', 'competitor', 'threat'],
    context_memory: ['remember', 'summary', 'recap', 'what did we', 'so far', 'previously', 'last time', 'history', 'context'],
  }

  for (const [type, words] of Object.entries(keywords)) {
    if (words.some(w => lower.includes(w))) {
      return type as AgentType
    }
  }

  return null
}

async function updateSummary(orgId: string, context: string) {
  try {
    const summary = await openai.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{
        role: 'user',
        content: `Summarize this investment deal conversation in 2 sentences:\n${context}`
      }],
      max_tokens: 80,
    })
    const s = summary.choices[0]?.message?.content || ''
    await db.execute({
      sql: `INSERT INTO chat_summaries (org_id, summary, updated_at) VALUES (?, ?, unixepoch())
            ON CONFLICT(org_id) DO UPDATE SET summary = excluded.summary, updated_at = excluded.updated_at`,
      args: [orgId, s],
    })
  } catch {}
}