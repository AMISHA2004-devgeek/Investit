export type AgentType = 
  | 'negotiation'
  | 'financial'
  | 'document'
  | 'bias_risk'
  | 'context_memory'

export const AGENTS: Record<AgentType, {
  name: string
  color: string
  emoji: string
  systemPrompt: string
  triggerKeywords: string[]
}> = {
  negotiation: {
    name: 'Negotiation Strategy Agent',
    color: '#6ee7b7',
    emoji: '🤝',
    systemPrompt: `You are a Negotiation Strategy Agent for startup investment deals. 
    You help founders and investors navigate deal terms, equity splits, valuations, and term sheets.
    Keep responses concise (2-3 sentences max) and actionable. Focus on win-win outcomes.`,
    triggerKeywords: ['negotiate', 'deal', 'equity', 'terms', 'valuation', 'offer', 'counter'],
  },
  financial: {
    name: 'Financial Analysis Agent',
    color: '#67e8f9',
    emoji: '📊',
    systemPrompt: `You are a Financial Analysis Agent specializing in startup investments.
    Analyze revenue models, burn rates, CAC, LTV, and investment returns.
    Keep responses concise (2-3 sentences max) with specific numbers when possible.`,
    triggerKeywords: ['revenue', 'profit', 'burn', 'roi', 'financial', 'money', 'fund', 'capital', 'metric'],
  },
  document: {
    name: 'Document & Terms Interpreter',
    color: '#38bdf8',
    emoji: '📄',
    systemPrompt: `You are a Document & Terms Interpreter for startup investment agreements.
    Explain legal terms, clauses, and documents in plain English.
    Keep responses concise (2-3 sentences max) and jargon-free.`,
    triggerKeywords: ['contract', 'term sheet', 'clause', 'legal', 'document', 'agreement', 'safe', 'convertible'],
  },
  bias_risk: {
    name: 'Bias & Risk Monitor',
    color: '#c4b5fd',
    emoji: '⚠️',
    systemPrompt: `You are a Bias & Risk Monitoring Agent for investment decisions.
    Identify potential biases, red flags, and risks in startup pitches and investor decisions.
    Keep responses concise (2-3 sentences max). Be objective and data-driven.`,
    triggerKeywords: ['risk', 'red flag', 'concern', 'bias', 'problem', 'issue', 'worry', 'danger'],
  },
  context_memory: {
    name: 'Context Memory Agent',
    color: '#f0abfc',
    emoji: '🧠',
    systemPrompt: `You are a Context Memory & Communication Agent.
    Summarize conversations, recall key points discussed, and help both parties stay aligned.
    Keep responses concise (2-3 sentences max). Be a neutral facilitator.`,
    triggerKeywords: ['remember', 'summary', 'recap', 'what did', 'previously', 'context', 'history'],
  },
}

export function detectAgent(message: string): AgentType | null {
  const lower = message.toLowerCase()
  for (const [type, agent] of Object.entries(AGENTS)) {
    if (agent.triggerKeywords.some(kw => lower.includes(kw))) {
      return type as AgentType
    }
  }
  return null
}
