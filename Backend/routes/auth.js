// ============================================
// CAREERSPHERE — AUTH ROUTES
// ============================================

const express = require('express');
const router = express.Router();
const passport = require('passport');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const authMiddleware = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'careersphere_secret_key_change_in_production';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';
const CLIENT_URL = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');

function buildFrontendLoginUrl(frontendOrigin) {
  // Frontend is served from / (static hosting) so absolute paths are safest.
  // If frontendOrigin is empty, fall back to CLIENT_URL.
  const base = (frontendOrigin || CLIENT_URL).replace(/\/$/, '');
  return `${base}/pages/login.html`;
}


function encodeOAuthState(payload) {
  try {
    return Buffer.from(JSON.stringify(payload)).toString('base64url');
  } catch {
    return '';
  }
}

function decodeOAuthState(state) {
  if (!state) return {};
  try {
    const parsed = JSON.parse(Buffer.from(state, 'base64url').toString('utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function sanitizeFrontendOrigin(origin) {
  if (!origin || typeof origin !== 'string') return '';
  try {
    const parsed = new URL(origin);
    if (!['http:', 'https:'].includes(parsed.protocol)) return '';
    return parsed.origin;
  } catch {
    return '';
  }
}

// ---- REGISTER ----
// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'jobseeker', phone } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    // Check existing
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role,
      phone: phone?.trim(),
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

// ---- LOGIN ----
// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check if user has password (OAuth users won't have password field)
    if (!user.password) {
      return res.status(401).json({ message: 'This account uses Google OAuth. Please login with Google.' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        headline: user.headline,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

// ---- GET CURRENT USER ----
// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ---- CHANGE PASSWORD ----
// PUT /api/auth/password
router.put('/password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Both current and new password are required' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters' });
    }

    const user = await User.findById(req.userId).select('+password');
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ---- LOGOUT (client-side token removal, but invalidate server-side if using refresh tokens) ----
// POST /api/auth/logout
router.post('/logout', authMiddleware, (req, res) => {
  // With JWT, logout is handled client-side by removing the token
  // If using refresh tokens, invalidate them here
  res.json({ message: 'Logged out successfully' });
});

// ---- GOOGLE OAUTH ----
// GET /api/auth/google
router.get('/google', (req, res, next) => {
  const frontendOrigin = sanitizeFrontendOrigin(req.query.frontend_origin);
  const redirect = (typeof req.query.redirect === 'string' && req.query.redirect === 'recruiter') ? 'recruiter' : '';
  const state = encodeOAuthState({ frontendOrigin, redirect });

  passport.authenticate('google', {
    scope: ['openid', 'profile', 'email'],
    session: false,
    state
  })(req, res, next);
});

// GET /api/auth/google/callback
router.get('/google/callback', (req, res) => {
  const oauthState = decodeOAuthState(req.query.state);
  const frontendOrigin = sanitizeFrontendOrigin(oauthState.frontendOrigin);
  const redirect = (typeof oauthState.redirect === 'string' && oauthState.redirect === 'recruiter') ? 'recruiter' : '';
  console.log('🔍 Google callback received, query params:', req.query);
  
  passport.authenticate('google', { session: false }, (err, user, info) => {
    console.log('✅ Passport authenticate called');
    console.log('  Error:', err);
    console.log('  User:', user ? { id: user._id, name: user.name, email: user.email } : 'none');
    console.log('  Info:', info);
    
    if (err) {
      console.error('❌ Google auth error:', err);
      return res.redirect(`${buildFrontendLoginUrl(frontendOrigin)}?error=auth_failed`);
    }

    if (!user) {
      console.error('❌ No user from Google auth');
      return res.redirect(`${buildFrontendLoginUrl(frontendOrigin)}?error=no_user`);
    }

    try {
      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id, role: user.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES }
      );
      console.log('✅ JWT token generated:', token.substring(0, 20) + '...');

      // Create user data object
      const userData = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      };

      // Build redirect URL with encoded parameters
      let redirectUrl = buildFrontendLoginUrl(frontendOrigin);
      redirectUrl += '?token=' + encodeURIComponent(token);
      redirectUrl += '&user=' + encodeURIComponent(JSON.stringify(userData));
      if (redirect) {
        redirectUrl += '&redirect=' + encodeURIComponent(redirect);
      }

      console.log('✅ Redirect URL constructed');
      console.log('  Token length:', token.length);
      console.log('  User data:', userData);
      console.log('  Full redirect (first 150 chars):', redirectUrl.substring(0, 150) + '...');

      res.redirect(redirectUrl);
    } catch (tokenErr) {
      console.error('❌ Token generation error:', tokenErr);
      res.redirect(`${buildFrontendLoginUrl(frontendOrigin)}?error=token_error`);
    }
  })(req, res);
});

// ---- LINKEDIN OAUTH ----
// GET /api/auth/linkedin
router.get('/linkedin',
  passport.authenticate('linkedin', { scope: ['r_emailaddress', 'r_liteprofile'], session: false })
);

// GET /api/auth/linkedin/callback
router.get('/linkedin/callback', (req, res) => {
  passport.authenticate('linkedin', { session: false }, (err, user, info) => {
    if (err) {
      console.error('LinkedIn auth error:', err);
      return res.redirect(`${buildFrontendLoginUrl()}?error=auth_failed`);
    }

    if (!user) {
      console.error('No user from LinkedIn auth');
      return res.redirect(`${buildFrontendLoginUrl()}?error=no_user`);
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    // Redirect to frontend with token
    const redirectUrl = new URL(buildFrontendLoginUrl());
    redirectUrl.searchParams.set('token', token);
    redirectUrl.searchParams.set('user', JSON.stringify({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    }));

    res.redirect(redirectUrl.toString());
  })(req, res);
});

module.exports = router;

