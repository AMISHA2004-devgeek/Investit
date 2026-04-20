'use client'
import { useEffect, useRef, useState } from 'react'
import Pusher from 'pusher-js'
import { useUser } from '@clerk/nextjs'
import { Send, Loader2, Bot, ChevronDown } from 'lucide-react'
import { AGENTS, AgentType } from '@/lib/agents'

interface Message {
  id?: number
  sender_id: string
  sender_name: string
  sender_role: string
  content: string
  is_agent?: boolean
  agent_type?: string
  created_at?: number
}

const AGENT_COMMANDS = [
  { key: '/negotiate', agent: 'negotiation', label: 'Negotiation Strategy' },
  { key: '/financial', agent: 'financial', label: 'Financial Analysis' },
  { key: '/document', agent: 'document', label: 'Document Interpreter' },
  { key: '/risk', agent: 'bias_risk', label: 'Risk Monitor' },
  { key: '/memory', agent: 'context_memory', label: 'Context Memory' },
]

export default function LiveChat({ orgId, dealName }: { orgId: string, dealName: string }) {
  const { user } = useUser()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [agentTyping, setAgentTyping] = useState<string | null>(null)
  const [showAgents, setShowAgents] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load history
    fetch(`/api/chat?orgId=${orgId}`)
      .then(r => r.json())
      .then(data => setMessages(data.messages || []))

    // Pusher subscription
    const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    })
    const channel = pusher.subscribe(`chat-${orgId}`)
    channel.bind('message', (data: Message) => {
      setMessages(prev => [...prev, data])
    })
    channel.bind('agent-typing', (data: { agent: string }) => {
      setAgentTyping(data.agent)
      setTimeout(() => setAgentTyping(null), 3000)
    })
    return () => { channel.unbind_all(); pusher.unsubscribe(`chat-${orgId}`) }
  }, [orgId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, agentTyping])

  async function sendMessage() {
    if (!input.trim() || loading) return
    setLoading(true)
    const msg = input.trim()
    setInput('')
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orgId, content: msg }),
    })
    setLoading(false)
  }

  function insertCommand(cmd: string) {
    setInput(cmd + ' ')
    setShowAgents(false)
  }

  const role = user?.publicMetadata?.role as string

  return (
    <div className="flex flex-col h-full" style={{ height: 'calc(100vh - 120px)' }}>
      {/* Chat header */}
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full animate-pulse-dot" style={{ background: 'var(--brand)' }} />
          <span className="font-medium text-white text-sm">{dealName}</span>
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(20,184,166,0.15)', color: 'var(--brand-light)' }}>
            Live
          </span>
        </div>
        <div className="flex gap-1.5">
          {Object.entries(AGENTS).map(([key, agent]) => (
            <div key={key} title={agent.name}
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs"
              style={{ background: `${agent.color}22`, border: `1px solid ${agent.color}44` }}>
              {agent.emoji}
            </div>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Deal room created. Start the conversation!
            </p>
            <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
              Type /negotiate, /financial, /document, /risk, or /memory to call an AI agent.
            </p>
          </div>
        )}
        {messages.map((msg, i) => {
          const isMe = msg.sender_id === user?.id
          const isAgent = msg.is_agent
          const agentInfo = isAgent && msg.agent_type ? AGENTS[msg.agent_type as AgentType] : null

          if (isAgent) return (
            <div key={i} className="flex gap-3 animate-slide-up">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0"
                style={{ background: `${agentInfo?.color}22`, border: `1px solid ${agentInfo?.color}44` }}>
                {agentInfo?.emoji || '🤖'}
              </div>
              <div className="max-w-[75%]">
                <p className="text-xs mb-1 font-medium" style={{ color: agentInfo?.color || 'var(--brand)' }}>
                  {agentInfo?.name || 'AI Agent'}
                </p>
                <div className="px-4 py-3 rounded-2xl rounded-tl-sm text-sm leading-relaxed"
                  style={{ background: `${agentInfo?.color}12`, border: `1px solid ${agentInfo?.color}22`, color: 'var(--text)' }}>
                  {msg.content}
                </div>
              </div>
            </div>
          )

          return (
            <div key={i} className={`flex gap-3 animate-slide-up ${isMe ? 'flex-row-reverse' : ''}`}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium shrink-0"
                style={{ background: isMe ? 'var(--brand)' : 'var(--surface-2)', color: isMe ? 'white' : 'var(--text-muted)' }}>
                {msg.sender_name?.[0]?.toUpperCase() || '?'}
              </div>
              <div className={`max-w-[70%] ${isMe ? 'items-end' : ''} flex flex-col`}>
                <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                  {isMe ? 'You' : msg.sender_name}
                  {msg.sender_role && <span className="ml-1 opacity-60">· {msg.sender_role}</span>}
                </p>
                <div className="px-4 py-2.5 rounded-2xl text-sm leading-relaxed"
                  style={{
                    background: isMe ? 'var(--brand)' : 'var(--surface-2)',
                    color: isMe ? 'white' : 'var(--text)',
                    borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  }}>
                  {msg.content}
                </div>
              </div>
            </div>
          )
        })}

        {agentTyping && (
          <div className="flex gap-3 animate-fade-in">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
              style={{ background: 'rgba(20,184,166,0.2)' }}>🤖</div>
            <div className="px-4 py-3 rounded-2xl rounded-tl-sm text-sm flex items-center gap-1.5"
              style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
              <span>{agentTyping} is thinking</span>
              <span className="flex gap-0.5">{[0,1,2].map(j => (
                <span key={j} className="w-1 h-1 rounded-full animate-bounce"
                  style={{ background: 'var(--brand)', animationDelay: `${j * 150}ms` }} />
              ))}</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Agent shortcuts */}
      {showAgents && (
        <div className="mx-4 mb-2 card overflow-hidden">
          {AGENT_COMMANDS.map(cmd => (
            <button key={cmd.key} onClick={() => insertCommand(cmd.key)}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-sm">
              <span>{AGENTS[cmd.agent as AgentType]?.emoji}</span>
              <span className="font-mono text-xs" style={{ color: 'var(--brand-light)' }}>{cmd.key}</span>
              <span style={{ color: 'var(--text-muted)' }}>{cmd.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="flex gap-2">
          <button onClick={() => setShowAgents(!showAgents)}
            className="p-2.5 rounded-xl transition-colors flex-shrink-0"
            style={{ background: showAgents ? 'rgba(20,184,166,0.2)' : 'var(--surface-2)', color: showAgents ? 'var(--brand)' : 'var(--text-muted)' }}>
            <Bot size={18} />
          </button>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Message... or /negotiate, /financial, /risk..."
            className="flex-1 px-4 py-2.5 rounded-xl text-sm text-white outline-none"
            style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
          />
          <button onClick={sendMessage} disabled={loading || !input.trim()}
            className="p-2.5 rounded-xl flex-shrink-0 transition-all"
            style={{ background: input.trim() ? 'var(--brand)' : 'var(--surface-2)', color: 'white' }}>
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
      </div>
    </div>
  )
}
