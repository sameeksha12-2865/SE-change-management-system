import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const DIST_DIR = path.resolve(__dirname, 'dist');
const PORT = process.env.PORT || 3000;

// If behind a reverse proxy (e.g., nginx, Heroku), trust X-Forwarded-* headers
app.enable('trust proxy');

// Minimal helmet hardening; disable CSP here to avoid breaking inline/importmap during local hosting
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

// Enforce HSTS (HTTPS-only) for 1 year in production-like hosts
app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  next();
});

// Redirect HTTP -> HTTPS when not on localhost or *.local
app.use((req, res, next) => {
  const host = req.hostname || '';
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || /\.local$/.test(host);
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol;
  if (!isLocal && proto !== 'https') {
    const target = 'https://' + (req.headers.host || host) + req.originalUrl;
    return res.redirect(301, target);
  }
  return next();
});

app.use(compression());
app.use(express.static(DIST_DIR, { maxAge: '1y', etag: true }));

// SPA fallback
app.get('*', (_req, res) => {
  res.sendFile(path.join(DIST_DIR, 'index.html'));
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${PORT}`);
});
