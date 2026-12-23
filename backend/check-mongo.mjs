/**
 * PostgreSQL connectivity checker
 * Run with: node check-mongo.mjs
 * (kept as check-mongo.mjs to avoid breaking any existing tooling references)
 */

import pg from 'pg'
import 'dotenv/config'

const { Client } = pg

const url = process.env.DATABASE_URL
console.log('Connecting to:', url ? url.replace(/:([^:@]+)@/, ':****@') : 'NOT SET')

if (!url) {
  console.error('✗ DATABASE_URL is not set')
  process.exit(1)
}

const client = new Client({
  connectionString: url,
  connectionTimeoutMillis: 8000,
  ssl: process.env.NODE_ENV === 'production' && process.env.DATABASE_SSL !== 'false'
    ? { rejectUnauthorized: false }
    : false
})

try {
  await client.connect()
  const { rows } = await client.query(
    `SELECT current_database() AS db,
            inet_server_addr() AS host,
            inet_server_port() AS port,
            version()          AS version`
  )
  const r = rows[0]
  console.log('✓ PostgreSQL connection successful')
  console.log('  Host:    ', r.host ?? 'localhost')
  console.log('  Port:    ', r.port ?? 5432)
  console.log('  Database:', r.db)
  console.log('  Version: ', r.version.split(' ').slice(0, 2).join(' '))
  await client.end()
  console.log('✓ Disconnected cleanly')
} catch (err) {
  console.error('✗ PostgreSQL connection failed:', err.message)
  process.exit(1)
}
