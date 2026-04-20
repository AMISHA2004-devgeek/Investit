# InvestIt 🚀

AI-powered investment platform connecting founders and investors with live deal rooms.

## Stack
- **Next.js 14** (App Router)
- **Clerk** — Auth + Organizations (deal rooms)
- **Pusher** — Live chat (works through hostel firewalls via HTTP long-polling)
- **Turso (libSQL)** — Lightweight SQLite over HTTP (firewall-friendly)
- **OpenAI GPT-4o-mini** — 5 AI agents
- **Resend** — Email invites

## Quick Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env.local
# Fill in all values in .env.local
```

### 3. Set up services (all have free tiers)

**Clerk** (https://clerk.com)
- Create app → get publishable key + secret key
- Enable Organizations in dashboard
- Set allowed redirect URLs

**Pusher** (https://pusher.com)
- Create Channels app → get App ID, Key, Secret, Cluster
- Choose cluster `ap2` for India

**Turso** (https://turso.tech) — Works through any firewall!
```bash
# Install Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash
turso auth login
turso db create investit
turso db show investit  # Get URL
turso db tokens create investit  # Get auth token
```

**OpenAI** (https://platform.openai.com)
- Create API key

**Resend** (https://resend.com)
- Create API key + verify sending domain

### 4. Initialize database
```bash
npm run db:push
```

### 5. Run development server
```bash
npm run dev
```

Open http://localhost:3000

## Features

### Founder
- **Overview** — Stats dashboard showing all deals
- **Let's Invest** — 6 investor business cards; click to fill startup pitch form → creates Clerk org + sends email invite
- **Past Deals** — All pitches with status; active deals have Live Chat button

### Investor
- **Overview** — Stats dashboard
- **Invites** — Accept/decline deal invites (also arrives via email + notification bell)
- **Workspaces** — All accepted deal rooms

### Live Chat
- Real-time via Pusher (HTTP long-polling fallback = works everywhere)
- **5 AI Agents** triggered by keywords or slash commands:
  - `/negotiate` → Negotiation Strategy Agent 🤝
  - `/financial` → Financial Analysis Agent 📊
  - `/document` → Document Interpreter Agent 📄
  - `/risk` → Bias & Risk Monitor ⚠️
  - `/memory` → Context Memory Agent 🧠
- Chat summaries auto-saved to Turso DB

### Notifications
- Bell icon with unread badge
- Auto-refreshes every 10 seconds
- Clicking navigates to relevant deal room

## Deploy to Vercel
```bash
npm install -g vercel
vercel
# Add all env vars in Vercel dashboard
```

## Why Turso for DB?
- Uses HTTP/WebSocket — **not blocked by firewalls**
- SQLite-compatible, ultra lightweight
- Free tier: 500 databases, 1B row reads/month
- No port configuration needed
