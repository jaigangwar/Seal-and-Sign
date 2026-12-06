import { applySchema } from './schema.js';

applySchema().then(() => console.log('[migrate] PostgreSQL schema applied.')).catch(err => {
  console.error('[migrate] Failed:', err.message);
  process.exitCode = 1;
});
