/**
 * Migration 002 — Add indexes to contact_messages
 *
 * Up:   Creates an index on `email` (for fast lookups by sender) and a
 *       compound index on `read` + `timestamp` (for paging unread messages).
 * Down: Drops those indexes.
 */

export const name = '002_add_contact_indexes'

/** @param {import('pg').PoolClient} client */
export async function up(client) {
  await client.query(`
    CREATE INDEX IF NOT EXISTS idx_contact_messages_email
    ON contact_messages (email)
  `)
  console.log('  ✓ Created index: idx_contact_messages_email')

  await client.query(`
    CREATE INDEX IF NOT EXISTS idx_contact_messages_read_timestamp
    ON contact_messages (read, timestamp DESC)
  `)
  console.log('  ✓ Created index: idx_contact_messages_read_timestamp')
}

/** @param {import('pg').PoolClient} client */
export async function down(client) {
  await client.query(`DROP INDEX IF EXISTS idx_contact_messages_email`)
  console.log('  ✓ Dropped index: idx_contact_messages_email')

  await client.query(`DROP INDEX IF EXISTS idx_contact_messages_read_timestamp`)
  console.log('  ✓ Dropped index: idx_contact_messages_read_timestamp')
}
