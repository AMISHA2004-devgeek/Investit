const { createClient } = require('@libsql/client')

const db = createClient({ url: 'file:investit.db' })

async function init() {
  console.log('Initializing local SQLite...')
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id TEXT NOT NULL, sender_id TEXT NOT NULL,
      sender_name TEXT NOT NULL, sender_role TEXT NOT NULL,
      content TEXT NOT NULL, is_agent INTEGER DEFAULT 0,
      agent_type TEXT, created_at INTEGER DEFAULT (unixepoch())
    );
    CREATE TABLE IF NOT EXISTS chat_summaries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id TEXT NOT NULL UNIQUE, summary TEXT NOT NULL,
      updated_at INTEGER DEFAULT (unixepoch())
    );
    CREATE TABLE IF NOT EXISTS deals (
      id INTEGER PRIMARY KEY AUTOINCREMENT, org_id TEXT,
      startup_name TEXT NOT NULL, description TEXT NOT NULL,
      founder_id TEXT NOT NULL, investor_email TEXT NOT NULL,
      investor_id TEXT, status TEXT DEFAULT 'pending',
      created_at INTEGER DEFAULT (unixepoch())
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL,
      type TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL,
      org_id TEXT, read INTEGER DEFAULT 0,
      created_at INTEGER DEFAULT (unixepoch())
    );
  `)
  console.log('✅ Done!')
  process.exit(0)
}

init().catch(e => { console.error('❌', e.message); process.exit(1) })