import 'dotenv/config';

export function databaseConfig(direct = false) {
  const value = (direct && process.env.DIRECT_URL) || process.env.DATABASE_URL;
  if (!value) throw new Error('Database connection URL is required.');
  const url = new URL(value);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  const privateRender = process.env.RENDER === 'true' && /^dpg-[a-z0-9]+-[a-z]$/.test(url.hostname);
  for (const key of ['sslmode', 'ssl', 'sslcert', 'sslkey', 'sslrootcert', 'uselibpqcompat']) url.searchParams.delete(key);
  return { connectionString: url.toString(), ssl: (local || privateRender) && process.env.DATABASE_TLS !== 'verify-full' ? false : { rejectUnauthorized: true } };
}
