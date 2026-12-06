import fs from 'node:fs/promises';
import pg from 'pg';
import { databaseConfig } from './config.js';

export async function applySchema() {
  const client = new pg.Client(databaseConfig(true));
  await client.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('seal-and-sign-schema'))");
    const sql = await fs.readFile(new URL('../../db/schema.sql', import.meta.url), 'utf8');
    await client.query(sql);
    await client.query('COMMIT');
  } finally {
    await client.end();
  }
}
