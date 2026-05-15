// ============================================
// CAREERSPHERE - PASSPORT CONFIG
// ============================================

const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const LinkedInStrategy = require('passport-linkedin-oauth2').Strategy;
const User = require('../models/user');

function normalizeEmail(email) {
  if (typeof email !== 'string') return '';
  return email.trim().toLowerCase();
}

function getGoogleEmail(profile) {
  const primary = profile?.emails?.[0]?.value;
  const fallback = profile?._json?.email;
  return normalizeEmail(primary || fallback);
}

function getGoogleAvatar(profile) {
  return profile?.photos?.[0]?.value || profile?._json?.picture || null;
}

// Google OAuth Strategy
// Never register the Google strategy unless credentials exist.
// This prevents silent OAuth failures and runtime crashes.
if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
  console.warn('[OAuth] Google credentials not configured (missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)');
} else {
  const effectiveGoogleCallbackURL = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback';


  console.log('[OAuth] Using Google callbackURL:', effectiveGoogleCallbackURL);

  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: effectiveGoogleCallbackURL
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const email = getGoogleEmail(profile);
      if (!email) {
        return done(null, false, { message: 'Google account did not return an email address' });
      }

      console.log('[Google OAuth] callback profile received:', {
        id: profile.id,
        email,
        name: profile.displayName,
      });

      // Check if user already exists by Google id
      let user = await User.findOne({ googleId: profile.id });
      if (user) {
        user.lastLogin = new Date();
        await user.save();
        console.log('[Google OAuth] existing googleId user updated');
        return done(null, user);
      }

      // Check if user exists with same normalized email and link account
      user = await User.findOne({ email });
      if (user) {
        user.googleId = profile.id;
        user.lastLogin = new Date();
        if (!user.avatar) user.avatar = getGoogleAvatar(profile);
        await user.save();
        console.log('[Google OAuth] existing email user linked with Google');
        return done(null, user);
      }

      // Create new user
      user = new User({
        googleId: profile.id,
        name: profile.displayName,
        email,
        avatar: getGoogleAvatar(profile),
        role: 'jobseeker',
        lastLogin: new Date(),
      });

      try {
        await user.save();
      } catch (saveErr) {
        // Handle race conditions / legacy mixed-case collisions gracefully.
        if (saveErr?.code === 11000) {
          const existingUser = await User.findOne({ email });
          if (existingUser) {
            existingUser.googleId = profile.id;
            existingUser.lastLogin = new Date();
            if (!existingUser.avatar) existingUser.avatar = getGoogleAvatar(profile);
            await existingUser.save();
            console.log('[Google OAuth] recovered duplicate-email race and linked account');
            return done(null, existingUser);
          }
        }
        throw saveErr;
      }

      console.log('[Google OAuth] new user created from Google profile');
      return done(null, user);
    } catch (err) {
      console.error('[Google OAuth] error:', err);
      return done(err, null);
    }
  }
));
}


// LinkedIn OAuth Strategy (only if credentials provided)

if (process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET) {
  passport.use(new LinkedInStrategy({
      clientID: process.env.LINKEDIN_CLIENT_ID,
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
      callbackURL: process.env.LINKEDIN_CALLBACK_URL || 'http://localhost:5000/api/auth/linkedin/callback',
      scope: ['r_emailaddress', 'r_liteprofile']
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user already exists
        let user = await User.findOne({ linkedinId: profile.id });

        if (user) {
          user.lastLogin = new Date();
          await user.save();
          return done(null, user);
        }

        // Check if user exists with same email
        const email = normalizeEmail(profile.emails?.[0]?.value);
        if (email) {
          user = await User.findOne({ email });
          if (user) {
            user.linkedinId = profile.id;
            user.lastLogin = new Date();
            await user.save();
            return done(null, user);
          }
        }

        // Create new user
        user = new User({
          linkedinId: profile.id,
          name: profile.displayName,
          email: email || `linkedin_${profile.id}@careersphere.local`,
          avatar: profile.photos?.[0]?.value || null,
          role: 'jobseeker',
          lastLogin: new Date(),
        });

        await user.save();
        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  ));
} else {
  console.warn('[OAuth] LinkedIn credentials not configured');
}

module.exports = passport;
