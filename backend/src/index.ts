import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { applySchema } from './db/schema.js';
import { verifyDbConnection } from './db/pool.js';
import { enquiriesRouter } from './routes/enquiries.js';
import { authRouter } from './routes/auth.js';
import { contentRouter } from './routes/content.js';
import { sendError } from './utils/errors.js';

dotenv.config();

if (Boolean(process.env.TURNSTILE_SECRET_KEY?.trim()) !== Boolean(process.env.TURNSTILE_SITE_KEY?.trim())) throw new Error('Optional Turnstile requires both API keys.');
const app = express();
const PORT = Number(process.env.PORT || 4000);

const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
    exposedHeaders: ['Retry-After'],
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '100kb' }));

// Malformed JSON error handler
app.use((err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err && err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'malformed_request', { message: 'Malformed JSON body.' });
  }
  return next(err);
});

app.get('/health', async (_req, res) => {
  try {
    await verifyDbConnection();
    return res.status(200).json({ status: 'ok', database: 'connected', schemaVersion: 3 });
  } catch (err: any) {
    return res.status(503).json({ status: 'degraded', database: 'unavailable' });
  }
});

app.use('/api/v1/enquiries', enquiriesRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1', contentRouter);

app.use((_req, res) => {
  return sendError(res, 404, 'not_found', { message: 'Endpoint not found.' });
});

app.use((err: { status?: number }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) return next(err);
  const status = err.status && err.status >= 400 && err.status <= 599 ? err.status : 500;
  return sendError(res, status, status < 500 ? 'malformed_request' : 'internal_error');
});

// Existing Render services can start the compiled entry point directly.
await applySchema();
app.listen(PORT, () => {
  console.log(`[seal-and-sign-api] Listening on http://localhost:${PORT}`);
});
