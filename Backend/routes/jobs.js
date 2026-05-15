// ============================================
// CAREERSPHERE — JOBS ROUTES
// ============================================

const express = require('express');
const router = express.Router();
const Job = require('../models/jobs');
const Application = require('../models/application');
const authMiddleware = require('../middleware/auth');

// ---- GET ALL JOBS (with filters) ----
// GET /api/jobs?location=&type=&salary=&skills=&page=&limit=
router.get('/', async (req, res) => {
  try {
    const {
      q, location, type, experience, minSalary,
      page = 1, limit = 20, sort = 'createdAt'
    } = req.query;

    const filter = { status: 'active' };

    if (q) {
      filter.$or = [
        { title:       { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { company:     { $regex: q, $options: 'i' } },
        { skills:      { $in: [new RegExp(q, 'i')] } },
      ];
    }
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (type)     filter.type     = type;
    if (experience) filter.experience = experience;

    const sortMap = {
      recent:  { createdAt: -1 },
      salary:  { salaryMax: -1 },
      popular: { applicants: -1 },
    };

    const jobs = await Job.find(filter)
      .sort(sortMap[sort] || { createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .select('-__v');

    const total = await Job.countDocuments(filter);

    res.json({
      jobs,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch jobs' });
  }
});

// ---- GET SINGLE JOB ----
// GET /api/jobs/:id
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    // Increment view count
    job.views = (job.views || 0) + 1;
    await job.save();

    res.json(job);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch job' });
  }
});

// ---- POST JOB (recruiter only) ----
// POST /api/jobs
router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.userRole !== 'recruiter' && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Only recruiters can post jobs' });
    }

    const {
      title, company, location, type, workMode, description,
      requirements, responsibilities, skills, salaryMin, salaryMax,
      experience, deadline,
    } = req.body;

    if (!title || !company || !description) {
      return res.status(400).json({ message: 'Title, company, and description are required' });
    }

    const job = new Job({
      title, company, location, type: type || 'Full Time',
      workMode: workMode || 'On-site', description,
      requirements: requirements || [],
      responsibilities: responsibilities || [],
      skills: skills || [],
      salaryMin, salaryMax, experience,
      deadline: deadline ? new Date(deadline) : null,
      postedBy: req.userId,
    });

    await job.save();
    res.status(201).json({ message: 'Job posted successfully', job });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to post job' });
  }
});

// ---- UPDATE JOB ----
// PUT /api/jobs/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => { job[key] = updates[key]; });
    await job.save();

    res.json({ message: 'Job updated', job });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update job' });
  }
});

// ---- DELETE JOB ----
// DELETE /api/jobs/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await job.deleteOne();
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete job' });
  }
});

// ---- APPLY FOR JOB ----
// POST /api/jobs/:id/apply
router.post('/:id/apply', authMiddleware, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    // Check already applied
    const existing = await Application.findOne({
      job: req.params.id, applicant: req.userId,
    });
    if (existing) {
      return res.status(409).json({ message: 'You have already applied for this job' });
    }

    const application = new Application({
      job: req.params.id,
      applicant: req.userId,
      coverLetter: req.body.coverLetter,
      resumeUrl: req.body.resumeUrl,
    });

    await application.save();

    // Increment job applicant count
    job.applicants = (job.applicants || 0) + 1;
    await job.save();

    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to apply' });
  }
});

// ---- GET MY APPLICATIONS ----
// GET /api/jobs/my/applications
router.get('/my/applications', authMiddleware, async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.userId })
      .populate('job', 'title company location type salaryMin salaryMax')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch applications' });
  }
});

// ---- GET JOB APPLICANTS (recruiter) ----
// GET /api/jobs/:id/applicants
router.get('/:id/applicants', authMiddleware, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const applications = await Application.find({ job: req.params.id })
      .populate('applicant', 'name email headline avatar skills experience')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch applicants' });
  }
});

// ---- UPDATE APPLICATION STATUS (recruiter) ----
// PUT /api/jobs/applications/:appId/status
router.put('/applications/:appId/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'reviewed', 'shortlisted', 'interview', 'offered', 'rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const application = await Application.findById(req.params.appId);
    if (!application) return res.status(404).json({ message: 'Application not found' });

    application.status = status;
    application.updatedAt = new Date();
    await application.save();

    res.json({ message: 'Status updated', application });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status' });
  }
});

module.exports = router;
