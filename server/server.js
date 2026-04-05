const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const xss = require('xss');

const authRoutes = require('./routes/authRoutes');
const pinRoutes = require('./routes/pinRoutes');
const quizRoutes = require('./routes/quizRoutes');

dotenv.config();
connectDB();

const app = express();

// ─── 1. HEADER SECURITY (Helmet) ──────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "https://accounts.google.com"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://accounts.google.com", "http://localhost:5000", "https://localhost:5443"],
      frameSrc: ["'self'", "https://accounts.google.com"],
    }
  },
  crossOriginEmbedderPolicy: false,
  xContentTypeOptions: true,
  xFrameOptions: { action: 'deny' },
  xXssProtection: true,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true
  },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));

// ─── 2. CORS ───────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:5173',
  'https://localhost:5173',
  'http://localhost:5174',
  'https://localhost:5174'
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS policy: origin not allowed'), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Handle preflight OPTIONS requests
app.options('*', cors());

app.use(express.json({ limit: '10kb' }));

// ─── 3. XSS PROTECTION ────────────────────────────────────
app.use((req, res, next) => {
  if (req.body) {
    const sanitize = (obj) => {
      for (const key in obj) {
        if (typeof obj[key] === 'string') {
          obj[key] = xss(obj[key]);
        } else if (typeof obj[key] === 'object') {
          sanitize(obj[key]);
        }
      }
    };
    sanitize(req.body);
  }
  next();
});

// ─── 4. CSRF PROTECTION ───────────────────────────────────
app.use((req, res, next) => {
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    const origin = req.headers.origin;
    const referer = req.headers.referer;

    if (origin && !allowedOrigins.includes(origin)) {
      return res.status(403).json({ message: 'CSRF check failed: invalid origin' });
    }
    if (!origin && referer) {
      const isAllowed = allowedOrigins.some(o => referer.startsWith(o));
      if (!isAllowed) {
        return res.status(403).json({ message: 'CSRF check failed: invalid referer' });
      }
    }
  }
  next();
});

// ─── 5. SECURITY HEADERS ──────────────────────────────────
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/pin', pinRoutes);
app.use('/api/quiz', quizRoutes);

app.get('/', (req, res) => res.json({ message: 'CyberSecure API running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));