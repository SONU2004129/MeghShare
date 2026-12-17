import admin from '../routes/admin.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// ── Resolve .env path ────────────────────────────────────────────────────────
// In local dev the .env sits at the project root (one level above /server).
// On Vercel the env vars are injected, so this is a no-op in production.
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, '../../.env') });

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import connectDB from '../config/db.js';
import uploadRoutes from '../routes/uploadRoutes.js';
import fileRoutes from '../routes/fileRoutes.js';
import visitRoutes from '../routes/visitRoutes.js';
import { apiLimiter } from '../middleware/rateLimiter.js';
import { errorHandler } from '../middleware/errorHandler.js';

// ── Create Express app ───────────────────────────────────────────────────────
const app = express();

// Trust the first proxy (Vercel / nginx / load balancer) so rate-limit sees
// the real client IP instead of the proxy's IP.
app.set('trust proxy', 1);

// ── Global middleware ────────────────────────────────────────────────────────
app.use(helmet());
app.use('/api/admin', admin);
app.use(
  cors({
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
);
app.use(express.json({ limit: '1mb' }));

// ── Health check (useful for uptime monitors and Vercel probes) ──────────────
app.get('/api/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'MeghShare API is running 🚀' });
});

// ── API routes ───────────────────────────────────────────────────────────────
app.use('/api', apiLimiter);
app.use('/api', uploadRoutes);
app.use('/api', fileRoutes);
app.use('/api', visitRoutes);

// ── Global error handler (must be registered AFTER routes) ───────────────────
app.use(errorHandler);

// ── Connect to MongoDB ───────────────────────────────────────────────────────
connectDB().catch(() => console.error('MongoDB connection failed'));

// ── Local development server ─────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`🟢 MeghShare server running on http://localhost:${PORT}`);
  });
}

// ── Export for Vercel serverless ──────────────────────────────────────────────
export default app;
