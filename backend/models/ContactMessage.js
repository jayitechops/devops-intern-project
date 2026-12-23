/**
 * ContactMessage — PostgreSQL-backed data access object.
 *
 * Uses the shared pg Pool from db.js so the connection is managed
 * centrally and reused across the application.
 */

import pool from '../db.js'

/**
 * Create the contact_messages table if it does not already exist.
 * Called once at startup before the HTTP server begins listening.
 */
export async function createTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id          SERIAL PRIMARY KEY,
      name        VARCHAR(100)  NOT NULL,
      email       VARCHAR(254)  NOT NULL,
      message     VARCHAR(500)  NOT NULL,
      timestamp   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
      read        BOOLEAN       NOT NULL DEFAULT FALSE
    )
  `)
}

/**
 * Insert a new contact message row.
 * @param {{ name: string, email: string, message: string }} fields
 * @returns {Promise<object>} The inserted row.
 */
export async function create({ name, email, message }) {
  const { rows } = await pool.query(
    `INSERT INTO contact_messages (name, email, message)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, message, timestamp, read`,
    [name, email.toLowerCase(), message]
  )
  return rows[0]
}

/**
 * Fetch all contact messages, newest first.
 * @returns {Promise<object[]>}
 */
export async function findAll() {
  const { rows } = await pool.query(
    `SELECT id, name, email, message, timestamp, read
     FROM contact_messages
     ORDER BY timestamp DESC`
  )
  return rows
}
