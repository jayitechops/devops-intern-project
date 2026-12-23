/**
 * Shared PostgreSQL connection pool.
 *
 * Reads DATABASE_URL from the environment (set via .env in development
 * and via Docker / GitHub Actions secrets in production).
 *
 * All modules import this pool instead of creating their own connections.
 */

import pg from 'pg'
import 'dotenv/config'

const { Pool } = pg

if (!process.env.DATABASE_URL) {
  console.warn('[db] DATABASE_URL is not set — database features will be unavailable.')
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 3_000,
  ssl: process.env.NODE_ENV === 'production' && process.env.DATABASE_SSL !== 'false'
    ? { rejectUnauthorized: false }
    : false
})

pool.on('error', (err) => {
  console.error('[db] Unexpected pool error:', err.message)
})

export default pool
