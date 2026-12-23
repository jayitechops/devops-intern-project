/**
 * Migration history table helpers.
 *
 * Records are stored in the _migrations table in the same PostgreSQL
 * database as the application data.
 */

import pool from '../db.js'

/** Create the _migrations table if it does not exist. */
export async function createMigrationsTable(client) {
  const q = client ?? pool
  await q.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id           SERIAL PRIMARY KEY,
      name         VARCHAR(255) NOT NULL UNIQUE,
      applied_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
      duration_ms  INTEGER      NOT NULL,
      checksum     VARCHAR(12)  NOT NULL
    )
  `)
}

/**
 * Return all applied migrations, ordered by application time.
 * @param {import('pg').PoolClient|import('pg').Pool} [client]
 * @returns {Promise<Map<string, object>>}
 */
export async function getApplied(client) {
  const q = client ?? pool
  const { rows } = await q.query(
    `SELECT name, applied_at AS "appliedAt", duration_ms AS "durationMs", checksum
     FROM _migrations
     ORDER BY applied_at ASC`
  )
  return new Map(rows.map(r => [r.name, r]))
}

/**
 * Record a successfully applied migration.
 * @param {{ name: string, durationMs: number, checksum: string }} opts
 * @param {import('pg').PoolClient} [client]
 */
export async function markApplied({ name, durationMs, checksum }, client) {
  const q = client ?? pool
  await q.query(
    `INSERT INTO _migrations (name, duration_ms, checksum)
     VALUES ($1, $2, $3)`,
    [name, durationMs, checksum]
  )
}

/**
 * Remove the record for a rolled-back migration.
 * @param {string} name
 * @param {import('pg').PoolClient} [client]
 */
export async function markRolledBack(name, client) {
  const q = client ?? pool
  await q.query(`DELETE FROM _migrations WHERE name = $1`, [name])
}
