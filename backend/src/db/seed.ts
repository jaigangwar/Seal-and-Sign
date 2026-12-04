import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import dotenv from 'dotenv';
import { hashPassword } from '../utils/crypto.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedSqlPath = path.resolve(__dirname, '../../db/seed.sql');

async function run() {
  const connStr = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!connStr) {
    throw new Error('DIRECT_URL or DATABASE_URL must be set in backend/.env');
  }

  const client = new pg.Client({
    connectionString: connStr,
    ssl: !connStr.includes('localhost') ? { rejectUnauthorized: false } : undefined,
  });

  await client.connect();
  try {
    const sql = fs.readFileSync(seedSqlPath, 'utf8');
    await client.query(sql);

    const ownerEmail = (process.env.OWNER_EMAIL || 'best.consulting@outlook.com').trim().toLowerCase();
    const ownerName = (process.env.OWNER_NAME || 'Prashant Sharma').trim();
    const ownerPassword = process.env.OWNER_PASSWORD || 'ChangeMeNow!2026';

    const existing = await client.query('SELECT id FROM staff_users WHERE email = $1', [ownerEmail]);
    if (existing.rowCount === 0) {
      const passwordHash = hashPassword(ownerPassword);
      await client.query(
        `INSERT INTO staff_users (name, email, password_hash, role, is_active)
         VALUES ($1, $2, $3, 'owner', TRUE)`,
        [ownerName, ownerEmail, passwordHash]
      );
      console.log(`[seed] Created owner account: ${ownerEmail}`);
    } else {
      console.log(`[seed] Owner account already exists: ${ownerEmail}`);
    }

    console.log('[seed] Seed completed successfully.');
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
