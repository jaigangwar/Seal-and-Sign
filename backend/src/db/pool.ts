import pg from 'pg';
import { databaseConfig } from './config.js';

export const SCHEMA_VERSION = 6;

export const pool = new pg.Pool({
  ...databaseConfig(),
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
  console.error('[db] Unexpected idle PostgreSQL client error:', err.message);
});

export async function verifyDbConnection(): Promise<boolean> {
  const client = await pool.connect();
  try {
    const result = await client.query('SELECT 1 FROM site_settings, portal_schema WHERE site_settings.id = 1 AND portal_schema.version = $1', [SCHEMA_VERSION]);
    if (!result.rowCount) throw new Error('Database initialization incomplete');
    return true;
  } finally {
    client.release();
  }
}
