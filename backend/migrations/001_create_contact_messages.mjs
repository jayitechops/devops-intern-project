/**
 * Migration 001 — Create the contact_messages table
 *
 * Up:   Creates the table with all required columns and constraints.
 * Down: Drops the table entirely.
 *
 * Note: ContactMessage.createTable() in server startup is a safety net
 * for the very first run. This migration is the authoritative schema
 * definition for tracked environments.
 */

export const name = '001_create_contact_messages'

/** @param {import('pg').PoolClient} client */
export async function up(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id          SERIAL        PRIMARY KEY,
      name        VARCHAR(100)  NOT NULL,
      email       VARCHAR(254)  NOT NULL,
      message     VARCHAR(500)  NOT NULL,
      timestamp   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
      read        BOOLEAN       NOT NULL DEFAULT FALSE
    )
  `)
  console.log('  ✓ Created table: contact_messages')
}

/** @param {import('pg').PoolClient} client */
export async function down(client) {
  await client.query(`DROP TABLE IF EXISTS contact_messages`)
  console.log('  ✓ Dropped table: contact_messages')
}
