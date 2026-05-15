// ============================================
// CAREERSPHERE — USERS ROUTES
// ============================================

const express = require('express');
const router = express.Router();
const User = require('../models/user');
const authMiddleware = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// File upload config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads', req.userId);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'resume') {
      if (['.pdf', '.doc', '.docx'].includes(path.extname(file.originalname).toLowerCase())) {
        cb(null, true);
      } else {
        cb(new Error('Only PDF, DOC, DOCX files allowed for resume'));
      }
    } else if (file.fieldname === 'avatar') {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only image files allowed for avatar'));
      }
    } else {
      cb(null, true);
    }
  },
});

// ---- GET USER PROFILE ----
// GET /api/users/:id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -__v');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch user' });
  }
});

// ---- UPDATE PROFILE ----
// PUT /api/users/profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const {
      name, headline, location, about, phone,
      linkedin, github, website, skills,
      experience, education, openToWork,
    } = req.body;

    const updates = {};
    if (name)      updates.name = name.trim();
    if (headline)  updates.headline = headline.trim();
    if (location)  updates.location = location.trim();
    if (about)     updates.about = about.trim();
    if (phone)     updates.phone = phone.trim();
    if (linkedin)  updates.linkedin = linkedin.trim();
    if (github)    updates.github = github.trim();
    if (website)   updates.website = website.trim();
    if (skills)    updates.skills = skills;
    if (experience) updates.experience = experience;
    if (education) updates.education = education;
    if (typeof openToWork === 'boolean') updates.openToWork = openToWork;

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ message: 'Profile updated', user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

// ---- UPLOAD AVATAR ----
// POST /api/users/avatar
router.post('/avatar', authMiddleware, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const avatarUrl = `/uploads/${req.userId}/${req.file.filename}`;
    await User.findByIdAndUpdate(req.userId, { avatar: avatarUrl });

    res.json({ message: 'Avatar uploaded', avatarUrl });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Upload failed' });
  }
});

// ---- UPLOAD RESUME ----
// POST /api/users/resume
router.post('/resume', authMiddleware, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const resumeUrl = `/uploads/${req.userId}/${req.file.filename}`;
    await User.findByIdAndUpdate(req.userId, { resumeUrl });

    res.json({ message: 'Resume uploaded', resumeUrl });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Upload failed' });
  }
});

// ---- CONNECT / FOLLOW ----
// POST /api/users/:id/connect
router.post('/:id/connect', authMiddleware, async (req, res) => {
  try {
    if (req.params.id === req.userId) {
      return res.status(400).json({ message: 'Cannot connect with yourself' });
    }

    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found' });

    const me = await User.findById(req.userId);

    // Check if already connected
    if (me.connections.includes(req.params.id)) {
      // Disconnect
      me.connections = me.connections.filter(id => id.toString() !== req.params.id);
      target.connections = target.connections.filter(id => id.toString() !== req.userId);
      await me.save(); await target.save();
      return res.json({ message: 'Disconnected', connected: false });
    }

    me.connections.push(req.params.id);
    target.connections.push(req.userId);
    await me.save(); await target.save();

    res.json({ message: 'Connected successfully', connected: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to connect' });
  }
});

// ---- ENDORSE SKILL ----
// POST /api/users/:id/endorse
router.post('/:id/endorse', authMiddleware, async (req, res) => {
  try {
    const { skill } = req.body;
    if (!skill) return res.status(400).json({ message: 'Skill is required' });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Find skill in user's skills array and add endorsement
    const skillEntry = user.skills.find(s => s.name.toLowerCase() === skill.toLowerCase());
    if (!skillEntry) return res.status(404).json({ message: 'Skill not found on profile' });

    if (!skillEntry.endorsedBy) skillEntry.endorsedBy = [];
    if (skillEntry.endorsedBy.includes(req.userId)) {
      return res.status(409).json({ message: 'Already endorsed this skill' });
    }

    skillEntry.endorsedBy.push(req.userId);
    await user.save();

    res.json({ message: 'Skill endorsed', endorsements: skillEntry.endorsedBy.length });
  } catch (err) {
    res.status(500).json({ message: 'Failed to endorse' });
  }
});

// ---- SEARCH USERS ----
// GET /api/users?q=&skills=&location=
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { q, location, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (q) {
      filter.$or = [
        { name:     { $regex: q, $options: 'i' } },
        { headline: { $regex: q, $options: 'i' } },
      ];
    }
    if (location) filter.location = { $regex: location, $options: 'i' };

    const users = await User.find(filter)
      .select('name headline avatar location skills openToWork')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Search failed' });
  }
});

module.exports = router;
