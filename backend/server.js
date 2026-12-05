import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import aiRoutes from './routes/ai.routes.js';
import tutorRoutes from './routes/tutor.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5001;
const HOST = '0.0.0.0';

const isProduction = process.env.NODE_ENV === 'production';
const LOCAL_DEV_ORIGIN_REGEX = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const TRUSTED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin(requestOrigin, callback) {
    if (!requestOrigin) {
      return callback(null, true);
    }
    if (!isProduction && LOCAL_DEV_ORIGIN_REGEX.test(requestOrigin)) {
      return callback(null, true);
    }
    if (TRUSTED_ORIGINS.includes(requestOrigin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body.',
    });
  }
  return next(err);
});

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'LearnMate AI backend is running',
  });
});

app.use('/api/ai', aiRoutes);
app.use('/api/tutor', tutorRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});

app.use((err, req, res, next) => {
  const statusCode =
    Number.isInteger(err?.statusCode) &&
    err.statusCode >= 400 &&
    err.statusCode < 600
      ? err.statusCode
      : 500;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode < 500 && err?.message
        ? err.message
        : 'An unexpected server error occurred.',
  });
});

app.listen(PORT, HOST, () => {
  console.log(`LearnMate AI backend listening on http://${HOST}:${PORT}`);
});
