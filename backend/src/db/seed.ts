import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { databaseConfig } from './config.js';
import { hashPassword, verifyPassword } from '../utils/crypto.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedSqlPath = path.resolve(__dirname, '../../db/seed.sql');

async function run() {
  const ownerPassword = process.env.OWNER_PASSWORD;
  if (!ownerPassword || ownerPassword.length < 12 || ownerPassword === 'ChangeMeNow!2026') throw new Error('Set a unique OWNER_PASSWORD of at least 12 characters.');
  const client = new pg.Client(databaseConfig(true));
  await client.connect();
  try {
    await client.query('BEGIN');
    const sql = fs.readFileSync(seedSqlPath, 'utf8');
    await client.query(sql);

    const ownerEmail = (process.env.OWNER_EMAIL || 'best.consulting@outlook.com').trim().toLowerCase();
    const ownerName = (process.env.OWNER_NAME || 'Prashant Sharma').trim();

    const existing = await client.query('SELECT id, role, password_hash FROM staff_users WHERE email = $1', [ownerEmail]);
    if (existing.rowCount === 0) {
      const passwordHash = hashPassword(ownerPassword);
      await client.query(
        `INSERT INTO staff_users (name, email, password_hash, role, is_active)
         VALUES ($1, $2, $3, 'owner', TRUE)`,
        [ownerName, ownerEmail, passwordHash]
      );
      console.log(`[seed] Created owner account: ${ownerEmail}`);
    } else if (existing.rows[0].role === 'owner' && await verifyPassword('ChangeMeNow!2026', existing.rows[0].password_hash)) {
      await client.query('UPDATE staff_users SET password_hash = $1 WHERE id = $2', [hashPassword(ownerPassword), existing.rows[0].id]);
      await client.query('DELETE FROM staff_sessions WHERE staff_id = $1', [existing.rows[0].id]);
    } else {
      console.log(`[seed] Owner account already exists: ${ownerEmail}`);
    }

    await client.query('COMMIT');
    console.log('[seed] Seed completed successfully.');
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
