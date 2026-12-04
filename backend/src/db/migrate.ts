import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import dotenv from 'dotenv';
import { setServers, resolve4 } from 'dns/promises';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, '../../db/schema.sql');

async function run() {
  // Use Google DNS for resolution
  await setServers(['8.8.8.8', '8.8.4.4']);
  
  let connStr = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!connStr) {
    throw new Error('DIRECT_URL or DATABASE_URL must be set in backend/.env');
  }
  
  // Resolve hostname to IP using Google DNS
  try {
    const ips = await resolve4('ep-dry-credit-biboc5lc.c-5.ap-southeast-1.aws.neon.tech');
    console.log('Resolved IPs:', ips);
    
    // Replace hostname with first IP in connection string
    connStr = connStr
      .replace('ep-dry-credit-biboc5lc.c-5.ap-southeast-1.aws.neon.tech', ips[0])
      .replace('ep-dry-credit-biboc5lc-pooler.c-5.ap-southeast-1.aws.neon.tech', ips[0]);
  } catch (err) {
    console.warn('DNS resolution failed, using original connection string:', err instanceof Error ? err.message : String(err));
  }
  
  const client = new pg.Client({
    connectionString: connStr,
    ssl: !connStr.includes('localhost') ? { rejectUnauthorized: false } : undefined,
  });
  
  await client.connect();
  try {
    const sql = fs.readFileSync(schemaPath, 'utf8');
    await client.query(sql);
    console.log('[migrate] Schema applied successfully to Neon PostgreSQL.');
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('[migrate] Failed:', err);
  process.exit(1);
});
