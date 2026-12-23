#!/usr/bin/env node
/**
 * Database Migration Runner (PostgreSQL)
 *
 * Usage:
 *   node migrate.mjs up          — apply all pending migrations
 *   node migrate.mjs down        — roll back the last applied migration
 *   node migrate.mjs status      — list applied and pending migrations
 *   node migrate.mjs up 003_...  — apply up to and including a specific migration
 *
 * Environment:
 *   DATABASE_URL   — required. PostgreSQL connection string.
 *   MIGRATION_DIR  — optional. Directory containing .mjs migration files
 *                    (default: ./migrations)
 */

import 'dotenv/config'
import pg from 'pg'
import { createHash } from 'crypto'
import { readdir, readFile } from 'fs/promises'
import { resolve, dirname } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
import {
  createMigrationsTable,
  getApplied,
  markApplied,
  markRolledBack
} from './models/Migration.js'

const { Pool } = pg
const __dirname = dirname(fileURLToPath(import.meta.url))
const MIGRATION_DIR = resolve(__dirname, process.env.MIGRATION_DIR || './migrations')

// ─── Pool ─────────────────────────────────────────────────────────────────────

let pool

function getPool() {
  if (!pool) {
    const url = process.env.DATABASE_URL
    if (!url) {
      err('DATABASE_URL is not set. Provide it via environment variable.')
      process.exit(1)
    }
    pool = new Pool({
      connectionString: url,
      max: 3,
      connectionTimeoutMillis: 10_000,
      ssl: process.env.NODE_ENV === 'production' && process.env.DATABASE_SSL !== 'false'
        ? { rejectUnauthorized: false }
        : false
    })
  }
  return pool
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function log(msg) { process.stdout.write(`[migrate] ${msg}\n`) }
function err(msg) { process.stderr.write(`[migrate] ERROR: ${msg}\n`) }

async function fileChecksum(filePath) {
  const content = await readFile(filePath, 'utf8')
  return createHash('sha256').update(content).digest('hex').slice(0, 12)
}

async function connect() {
  log('Connecting to PostgreSQL…')
  const client = await getPool().connect()
  const { rows } = await client.query('SELECT current_database(), inet_server_addr(), inet_server_port()')
  const r = rows[0]
  log(`Connected to: ${r.inet_server_addr ?? 'localhost'}:${r.inet_server_port ?? 5432} / ${r.current_database}`)
  client.release()
}

async function disconnect() {
  if (pool) {
    await pool.end()
    log('Disconnected.')
  }
}

/**
 * Returns all .mjs files in MIGRATION_DIR sorted by filename.
 * The numeric prefix (001_, 002_, …) defines execution order.
 */
async function discoverMigrations() {
  let files
  try {
    files = await readdir(MIGRATION_DIR)
  } catch {
    err(`Migration directory not found: ${MIGRATION_DIR}`)
    process.exit(1)
  }

  return files
    .filter(f => f.endsWith('.mjs'))
    .sort()
    .map(f => ({
      filename: f,
      name: f.replace(/\.mjs$/, ''),
      path: resolve(MIGRATION_DIR, f)
    }))
}

// ─── Commands ─────────────────────────────────────────────────────────────────

async function status() {
  const [migrations, applied] = await Promise.all([
    discoverMigrations(),
    getApplied(getPool())
  ])

  log(`\nMigration status (${MIGRATION_DIR}):`)
  log('─'.repeat(60))

  if (migrations.length === 0) {
    log('No migration files found.')
    return
  }

  for (const m of migrations) {
    const record = applied.get(m.name)
    if (record) {
      const date = new Date(record.appliedAt).toISOString().replace('T', ' ').slice(0, 19)
      log(`  ✓ ${m.name}  (applied ${date}, ${record.durationMs}ms)`)
    } else {
      log(`  ○ ${m.name}  (pending)`)
    }
  }

  const pendingCount = migrations.filter(m => !applied.has(m.name)).length
  log('─'.repeat(60))
  log(`${applied.size} applied, ${pendingCount} pending\n`)
}

async function up(targetName) {
  const [migrations, applied] = await Promise.all([
    discoverMigrations(),
    getApplied(getPool())
  ])

  const pending = migrations.filter(m => !applied.has(m.name))

  if (pending.length === 0) {
    log('Nothing to migrate — all migrations already applied.')
    return
  }

  const toRun = targetName
    ? pending.filter(m => m.name <= targetName)
    : pending

  if (toRun.length === 0) {
    log(`No pending migrations found up to "${targetName}".`)
    return
  }

  for (const m of toRun) {
    log(`\nApplying: ${m.name}`)
    const module = await import(pathToFileURL(m.path).href)

    if (typeof module.up !== 'function') {
      err(`Migration "${m.name}" does not export an up() function. Aborting.`)
      process.exit(1)
    }

    const checksum = await fileChecksum(m.path)
    const start = Date.now()

    // Each migration runs inside a transaction so a failure is fully rolled back.
    const client = await getPool().connect()
    try {
      await client.query('BEGIN')
      await module.up(client)
      const durationMs = Date.now() - start
      await markApplied({ name: m.name, durationMs, checksum }, client)
      await client.query('COMMIT')
      log(`  Applied in ${durationMs}ms ✓`)
    } catch (e) {
      await client.query('ROLLBACK')
      err(`Migration "${m.name}" failed and was rolled back:\n  ${e.message}`)
      err('Fix the issue and re-run.')
      client.release()
      process.exit(1)
    } finally {
      client.release()
    }
  }

  log(`\nDone. ${toRun.length} migration(s) applied.`)
}

async function down() {
  const [migrations, applied] = await Promise.all([
    discoverMigrations(),
    getApplied(getPool())
  ])

  if (applied.size === 0) {
    log('No migrations have been applied yet.')
    return
  }

  // Roll back the most recently applied migration.
  const lastApplied = [...applied.values()].sort(
    (a, b) => new Date(b.appliedAt) - new Date(a.appliedAt)
  )[0]

  const target = migrations.find(m => m.name === lastApplied.name)
  if (!target) {
    err(`Migration file for "${lastApplied.name}" not found on disk. Cannot roll back.`)
    process.exit(1)
  }

  log(`\nRolling back: ${target.name}`)
  const module = await import(pathToFileURL(target.path).href)

  if (typeof module.down !== 'function') {
    err(`Migration "${target.name}" does not export a down() function. Cannot roll back.`)
    process.exit(1)
  }

  const client = await getPool().connect()
  try {
    await client.query('BEGIN')
    await module.down(client)
    await markRolledBack(target.name, client)
    await client.query('COMMIT')
    log(`  Rolled back ✓\n`)
  } catch (e) {
    await client.query('ROLLBACK')
    err(`Rollback of "${target.name}" failed:\n  ${e.message}`)
    client.release()
    process.exit(1)
  } finally {
    client.release()
  }
}

// ─── Checksum validation ──────────────────────────────────────────────────────

async function validateChecksums() {
  const [migrations, applied] = await Promise.all([
    discoverMigrations(),
    getApplied(getPool())
  ])

  let warnings = 0
  for (const m of migrations) {
    const record = applied.get(m.name)
    if (!record) continue
    const current = await fileChecksum(m.path)
    if (current !== record.checksum) {
      err(`CHECKSUM MISMATCH: "${m.name}" was modified after it was applied.`)
      err(`  Stored: ${record.checksum}  Current: ${current}`)
      warnings++
    }
  }
  return warnings
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const [, , command, argument] = process.argv

const VALID_COMMANDS = ['up', 'down', 'status']
if (!VALID_COMMANDS.includes(command)) {
  err(`Unknown command "${command ?? ''}". Valid commands: ${VALID_COMMANDS.join(', ')}`)
  process.exit(1)
}

try {
  await connect()

  // Ensure the _migrations table exists before any other query.
  await createMigrationsTable(getPool())

  const warnings = await validateChecksums()
  if (warnings > 0) {
    err(`Found ${warnings} checksum warning(s). Review before proceeding.`)
    if (command === 'up') process.exit(1)
  }

  if (command === 'status') await status()
  else if (command === 'up')   await up(argument)
  else if (command === 'down') await down()

  await disconnect()
  process.exit(0)
} catch (e) {
  err(`Unexpected error: ${e.message}`)
  err(e.stack)
  await disconnect().catch(() => {})
  process.exit(1)
}
