// ============================================
// CAREERSPHERE — BACKEND SERVER
// ============================================

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const passport = require('passport');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// ---- MIDDLEWARE ----
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:3000',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

app.use(cors({
  origin(origin, callback) {
    // Allow non-browser requests and local file-based previews.
    if (!origin || origin === 'null') return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Passport middleware
app.use(passport.initialize());
require('./config/passport');

// Static files (for serving uploaded resumes/photos)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve Frontend static files so URLs like /pages/login.html work
// (this avoids "Cannot GET /pages/login.html" and fixes OAuth redirects).
app.use(express.static(path.join(__dirname, '..', 'Frontend')));

// ---- REQUEST LOGGER (dev) ----
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
  });
}

// ---- ROUTES ----
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/users',    require('./routes/users'));
app.use('/api/jobs',     require('./routes/jobs'));
app.use('/api/messages', require('./routes/messages'));

// OAuth fallback: if auth callback ever lands on backend /pages URLs,
// forward to frontend while preserving query params.
app.get('/pages/:page', (req, res) => {
  // NOTE: Google login redirects to /pages/login.html with querystring.
  // Allow at least the login + register pages used by OAuth.
const allowedPages = new Set(['login.html', 'register.html']);

  // This ensures `/pages/login.html?token=...` still resolves to `login.html`.
  // Express already treats `req.params.page` as the path segment only, but
  // we defensively normalize any accidental inputs.


  if (!allowedPages.has(req.params.page)) {
    return res.status(404).json({ message: 'Route not found' });
  }

  const clientBase = (process.env.CLIENT_URL || 'http://127.0.0.1:5500').replace(/\/$/, '');
  const target = new URL(`/pages/${req.params.page}`, clientBase);

  Object.entries(req.query || {}).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach(v => target.searchParams.append(key, String(v)));
    } else if (value !== undefined) {
      target.searchParams.set(key, String(value));
    }
  });

  return res.redirect(target.toString());
});

// ---- HEALTH CHECK ----
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'CareerSphere API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ---- 404 HANDLER ----
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// ---- ERROR HANDLER ----
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
});

// ---- CONNECT DB & START ----
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/careersphere', {
    
    
  })
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => {
      console.log(`🚀 CareerSphere server running at http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;
