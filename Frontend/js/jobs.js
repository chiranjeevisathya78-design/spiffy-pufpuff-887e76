// ============================================
// CAREERSPHERE — JOBS JS
// ============================================

const ALL_JOBS = [
  {
    id: 1, title: 'Senior React Developer', company: 'Flipkart', logo: 'FL', color: '#F79009',
    location: 'Bengaluru', type: 'Remote', salary: '₹28–40 LPA', experience: '4–7 years',
    posted: '2h ago', badge: 'hot', saved: false,
    tags: ['React', 'TypeScript', 'Node.js', 'GraphQL'],
    description: `We are looking for an experienced React Developer to join our Commerce Platform team. You'll be working on high-traffic features used by millions of users daily.`,
    responsibilities: [
      'Lead frontend architecture for key product areas',
      'Collaborate with design, backend, and product teams',
      'Optimize performance for mobile and desktop',
      'Mentor junior developers',
      'Conduct code reviews and maintain quality standards',
    ],
    requirements: [
      '4+ years of React experience',
      'Strong TypeScript skills',
      'Experience with REST APIs and GraphQL',
      'Knowledge of performance optimization techniques',
      'Experience with CI/CD pipelines',
    ],
    skills: ['React', 'TypeScript', 'GraphQL', 'Node.js', 'Jest', 'Git'],
    perks: ['ESOP', 'Health Insurance', 'WFH allowance', 'Learning budget', 'Gym membership'],
  },
  {
    id: 2, title: 'Machine Learning Engineer', company: 'Google', logo: 'GO', color: '#4285F4',
    location: 'Hyderabad', type: 'Hybrid', salary: '₹45–70 LPA', experience: '3–6 years',
    posted: '5h ago', badge: 'new', saved: false,
    tags: ['Python', 'TensorFlow', 'MLOps', 'PyTorch'],
    description: `Join Google's AI research team in Hyderabad. You'll work on large-scale ML systems that power search, ads, and assistant products.`,
    responsibilities: [
      'Design and implement ML models at scale',
      'Build and maintain data pipelines',
      'Collaborate with research scientists',
      'Deploy models to production with high reliability',
      'Run A/B experiments and analyze results',
    ],
    requirements: [
      '3+ years of ML engineering experience',
      'Strong Python and ML framework knowledge',
      'Experience with distributed computing',
      'Familiarity with MLOps practices',
      'Strong mathematical background',
    ],
    skills: ['Python', 'TensorFlow', 'PyTorch', 'Kubernetes', 'SQL', 'Spark'],
    perks: ['₹5L joining bonus', 'RSUs', 'Premium health', 'Free meals', 'Flexible hours'],
  },
  {
    id: 3, title: 'Product Manager', company: 'Razorpay', logo: 'RZ', color: '#2CB5E8',
    location: 'Bengaluru', type: 'On-site', salary: '₹35–55 LPA', experience: '3–6 years',
    posted: '1d ago', badge: null, saved: false,
    tags: ['Product Strategy', 'Fintech', 'Agile', 'SQL'],
    description: `Lead product development for Razorpay's payment gateway products. You'll own the roadmap, work with engineering teams, and drive key metrics.`,
    responsibilities: [
      'Define and own the product roadmap',
      'Work with engineering and design to ship features',
      'Analyze data to drive product decisions',
      'Engage with enterprise clients to gather requirements',
      'Present strategy to leadership',
    ],
    requirements: [
      '3+ years of PM experience, preferably fintech',
      'Strong analytical and data skills',
      'Excellent communication and stakeholder management',
      'Technical background preferred',
      'Experience with Agile methodologies',
    ],
    skills: ['Product Strategy', 'SQL', 'Jira', 'Figma', 'Analytics', 'Fintech'],
    perks: ['ESOPs', 'Health insurance', 'Learning allowance', 'Remote Fridays'],
  },
  {
    id: 4, title: 'DevOps Engineer', company: 'Infosys', logo: 'IN', color: '#007DC6',
    location: 'Pune', type: 'Hybrid', salary: '₹18–28 LPA', experience: '2–5 years',
    posted: '2d ago', badge: null, saved: false,
    tags: ['AWS', 'Docker', 'Kubernetes', 'Terraform'],
    description: `Join our cloud infrastructure team to build and maintain scalable DevOps pipelines for enterprise clients across industries.`,
    responsibilities: [
      'Design CI/CD pipelines using Jenkins, GitHub Actions',
      'Manage Kubernetes clusters on AWS/GCP',
      'Implement infrastructure as code with Terraform',
      'Monitor systems and respond to incidents',
      'Collaborate with development teams on deployments',
    ],
    requirements: [
      '2+ years of DevOps/Cloud experience',
      'AWS or GCP certification preferred',
      'Kubernetes expertise',
      'Scripting skills (Bash, Python)',
      'Experience with monitoring tools (Datadog, Prometheus)',
    ],
    skills: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'Jenkins', 'Python'],
    perks: ['Training sponsorship', 'Certification budget', 'Flexible hours', 'Insurance'],
  },
  {
    id: 5, title: 'UI/UX Designer', company: 'Swiggy', logo: 'SW', color: '#FC8019',
    location: 'Bengaluru', type: 'Remote', salary: '₹20–32 LPA', experience: '2–5 years',
    posted: '3d ago', badge: 'new', saved: true,
    tags: ['Figma', 'Design Systems', 'User Research', 'Prototyping'],
    description: `Create delightful user experiences for Swiggy's food delivery and Instamart platforms, used by 50M+ users across India.`,
    responsibilities: [
      'Own design for key product features end-to-end',
      'Conduct user research and usability tests',
      'Build and maintain the Swiggy design system',
      'Collaborate with PMs and engineers',
      'Present designs to senior leadership',
    ],
    requirements: [
      '2+ years of product design experience',
      'Expert-level Figma skills',
      'Experience with design systems',
      'Portfolio demonstrating strong UX thinking',
      'Consumer app experience preferred',
    ],
    skills: ['Figma', 'Prototyping', 'User Research', 'Design Systems', 'Framer'],
    perks: ['Swiggy Pro membership', 'Remote-first', 'Flexible hours', 'Learning budget'],
  },
  {
    id: 6, title: 'Backend Engineer (Go)', company: 'Zepto', logo: 'ZE', color: '#7C3AED',
    location: 'Mumbai', type: 'On-site', salary: '₹22–36 LPA', experience: '2–5 years',
    posted: '4d ago', badge: null, saved: false,
    tags: ['Go', 'PostgreSQL', 'Redis', 'Microservices'],
    description: `Build the backend systems that power India's fastest growing quick-commerce platform. You'll work on high-throughput, low-latency services.`,
    responsibilities: [
      'Build and scale microservices in Go',
      'Design database schemas and optimize queries',
      'Implement caching strategies with Redis',
      'Work on real-time order management systems',
      'Participate in on-call rotation',
    ],
    requirements: [
      '2+ years of backend experience',
      'Strong Go or equivalent compiled language skills',
      'Database design expertise (PostgreSQL, MySQL)',
      'Understanding of distributed systems',
      'Experience with message queues (Kafka, RabbitMQ)',
    ],
    skills: ['Go', 'PostgreSQL', 'Redis', 'Kafka', 'Docker', 'gRPC'],
    perks: ['ESOPs', 'High-growth startup environment', 'Meals', 'Insurance'],
  },
  {
    id: 7, title: 'Data Scientist', company: 'CRED', logo: 'CR', color: '#1A1A2E',
    location: 'Bengaluru', type: 'Hybrid', salary: '₹25–40 LPA', experience: '2–5 years',
    posted: '1d ago', badge: 'new', saved: false,
    tags: ['Python', 'Statistics', 'ML', 'SQL'],
    description: `Use data to power CRED's credit risk models, personalization engines, and product analytics — helping premium users get more value.`,
    responsibilities: [
      'Build predictive models for credit risk and fraud detection',
      'Design and analyze A/B experiments',
      'Work with large datasets using PySpark and SQL',
      'Communicate findings to business stakeholders',
      'Collaborate with ML engineering to deploy models',
    ],
    requirements: [
      '2+ years of data science experience',
      'Strong statistics and ML fundamentals',
      'Expert SQL and Python skills',
      'Experience with ML libraries (scikit-learn, XGBoost)',
      'Fintech or credit experience a plus',
    ],
    skills: ['Python', 'SQL', 'scikit-learn', 'XGBoost', 'PySpark', 'Tableau'],
    perks: ['CRED coins', 'ESOPs', 'Premium health', 'Remote Wednesdays'],
  },
  {
    id: 8, title: 'iOS Developer (Swift)', company: 'PhonePe', logo: 'PP', color: '#5F259F',
    location: 'Bengaluru', type: 'On-site', salary: '₹25–40 LPA', experience: '3–6 years',
    posted: '2d ago', badge: null, saved: false,
    tags: ['Swift', 'SwiftUI', 'iOS', 'Objective-C'],
    description: `Build the PhonePe app used by 500M+ Indians for payments, investments, and insurance. You'll own end-to-end feature development.`,
    responsibilities: [
      'Develop and maintain iOS features in Swift/SwiftUI',
      'Optimize app performance and startup time',
      'Integrate payment SDKs and security frameworks',
      'Write unit and UI tests',
      'Work with backend teams on API design',
    ],
    requirements: [
      '3+ years of iOS development',
      'Strong Swift skills; SwiftUI preferred',
      'Experience with financial/payment apps preferred',
      'Knowledge of iOS security best practices',
      'Published apps on App Store',
    ],
    skills: ['Swift', 'SwiftUI', 'Xcode', 'Core Data', 'UIKit', 'REST APIs'],
    perks: ['ESOPs', 'Health insurance', 'Education allowance', 'Gym'],
  },
];

let activeJobId = null;
let savedJobs = new Set(ALL_JOBS.filter(j => j.saved).map(j => j.id));
let filteredJobs = [...ALL_JOBS];

document.addEventListener('DOMContentLoaded', () => {
  renderJobList(filteredJobs);
  updateJobCount(filteredJobs.length);
  checkAuth();
});

function checkAuth() {
  const user = getCurrentUser?.();
  const authBtn = document.getElementById('authBtn');
  if (user && authBtn) {
    authBtn.textContent = 'Dashboard';
    authBtn.href = 'dashboard.html';
  }
}

function renderJobList(jobs) {
  const container = document.getElementById('jobListContainer');
  if (!container) return;

  if (!jobs.length) {
    container.innerHTML = `
      <div style="text-align:center;padding:60px 20px;color:var(--text-muted)">
        <p style="font-size:2rem;margin-bottom:12px">🔍</p>
        <p style="font-size:0.95rem;font-weight:600">No jobs found</p>
        <p style="font-size:0.82rem;margin-top:4px">Try adjusting your search or filters</p>
      </div>`;
    return;
  }

  container.innerHTML = jobs.map(job => `
    <div class="job-list-item ${activeJobId === job.id ? 'active' : ''}" onclick="showJobDetail(${job.id})" id="job-item-${job.id}">
      <div class="job-list-logo" style="background:${job.color}22;color:${job.color};border:1px solid ${job.color}44">${job.logo}</div>
      <div class="job-list-body">
        <p class="job-list-title">${job.title}</p>
        <p class="job-list-company">${job.company}</p>
        <div class="job-list-meta">
          <span class="job-list-pill">📍 ${job.location}</span>
          <span class="job-list-pill">💼 ${job.type}</span>
          <span class="job-list-pill">📅 ${job.experience}</span>
        </div>
      </div>
      <div class="job-list-right">
        <span class="job-list-salary">${job.salary}</span>
        <span class="job-list-time">${job.posted}</span>
        <button class="save-btn ${savedJobs.has(job.id) ? 'saved' : ''}" onclick="toggleSave(event, ${job.id})">${savedJobs.has(job.id) ? '🔖' : '🏷'}</button>
      </div>
      ${job.badge ? `<span class="job-badge ${job.badge}">${job.badge.toUpperCase()}</span>` : ''}
    </div>
  `).join('');
}

function showJobDetail(id) {
  const job = ALL_JOBS.find(j => j.id === id);
  if (!job) return;

  activeJobId = id;

  // Update active state
  document.querySelectorAll('.job-list-item').forEach(el => el.classList.remove('active'));
  document.getElementById(`job-item-${id}`)?.classList.add('active');

  const placeholder = document.getElementById('detailPlaceholder');
  const content = document.getElementById('jobDetailContent');
  if (placeholder) placeholder.style.display = 'none';
  if (!content) return;
  content.style.display = 'block';

  content.innerHTML = `
    <div class="detail-header">
      <div class="detail-logo" style="background:${job.color}22;color:${job.color};border:1px solid ${job.color}44;font-size:1rem;font-weight:700">${job.logo}</div>
      <h2 class="detail-title">${job.title}</h2>
      <p class="detail-company">${job.company} · ${job.location}</p>
      <div class="detail-pills">
        <span class="detail-pill">💼 ${job.type}</span>
        <span class="detail-pill">📅 ${job.experience}</span>
        <span class="detail-pill">💰 ${job.salary}</span>
        <span class="detail-pill">🕐 ${job.posted}</span>
      </div>
      <div class="detail-actions">
        <button class="btn btn-primary apply-sidebar-btn" onclick="applyJob(${job.id})">⚡ One-Click Apply</button>
        <button class="save-btn ${savedJobs.has(job.id) ? 'saved' : ''}" style="padding:10px 14px" onclick="toggleSave(event,${job.id})">${savedJobs.has(job.id) ? '🔖 Saved' : '🏷 Save'}</button>
      </div>
    </div>

    <div class="detail-section">
      <p class="detail-section-title">About the Role</p>
      <p>${job.description}</p>
    </div>

    <div class="detail-section">
      <p class="detail-section-title">Responsibilities</p>
      <ul>${job.responsibilities.map(r => `<li>${r}</li>`).join('')}</ul>
    </div>

    <div class="detail-section">
      <p class="detail-section-title">Requirements</p>
      <ul>${job.requirements.map(r => `<li>${r}</li>`).join('')}</ul>
    </div>

    <div class="detail-section">
      <p class="detail-section-title">Required Skills</p>
      <div class="skill-tags">${job.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>
    </div>

    <div class="detail-section">
      <p class="detail-section-title">Perks & Benefits</p>
      <div class="skill-tags">${job.perks.map(p => `<span class="detail-pill" style="background:rgba(16,185,129,0.1);border-color:rgba(16,185,129,0.2);color:#10b981">✓ ${p}</span>`).join('')}</div>
    </div>
  `;

  // Smooth scroll to top on mobile
  document.getElementById('jobDetailPanel')?.scrollTo({ top: 0, behavior: 'smooth' });
}

function applyJob(id) {
  const user = getCurrentUser?.();
  if (!user) {
    showToast('Sign in required', 'Please sign in to apply', 'warning');
    setTimeout(() => window.location.href = 'login.html', 1200);
    return;
  }
  const job = ALL_JOBS.find(j => j.id === id);
  showToast('Application Sent! 🚀', `Applied for ${job?.title} at ${job?.company}`, 'success');
}

function toggleSave(e, id) {
  e.stopPropagation();
  if (savedJobs.has(id)) {
    savedJobs.delete(id);
    showToast('Removed', 'Job removed from saved', 'info');
  } else {
    savedJobs.add(id);
    showToast('Saved! 🔖', 'Job added to your saved list', 'success');
  }
  // Update button states
  document.querySelectorAll(`[onclick*="toggleSave(event, ${id})"], [onclick*="toggleSave(event,${id})"]`).forEach(btn => {
    btn.classList.toggle('saved', savedJobs.has(id));
    btn.textContent = savedJobs.has(id) ? '🔖 Saved' : '🏷 Save';
  });
  if (activeJobId === id) showJobDetail(id);
  renderJobList(filteredJobs);
}

function filterJobList(query) {
  const q = query.toLowerCase();
  filteredJobs = ALL_JOBS.filter(j =>
    j.title.toLowerCase().includes(q) ||
    j.company.toLowerCase().includes(q) ||
    j.tags.some(t => t.toLowerCase().includes(q)) ||
    j.location.toLowerCase().includes(q)
  );
  renderJobList(filteredJobs);
  updateJobCount(filteredJobs.length);
}

function sortJobs(by) {
  const sorted = [...filteredJobs];
  if (by === 'salary') sorted.sort((a, b) => parseInt(b.salary.replace(/\D/g,'')) - parseInt(a.salary.replace(/\D/g,'')));
  else if (by === 'company') sorted.sort((a, b) => a.company.localeCompare(b.company));
  else if (by === 'match') sorted.sort(() => Math.random() - 0.5);
  renderJobList(sorted);
}

function applyFilters() {
  showToast('Filters applied', `Showing ${filteredJobs.length} matching jobs`, 'info');
}

function clearFilters() {
  document.querySelectorAll('.filter-sidebar input[type="checkbox"]').forEach(cb => cb.checked = false);
  filteredJobs = [...ALL_JOBS];
  renderJobList(filteredJobs);
  updateJobCount(filteredJobs.length);
  showToast('Filters cleared', 'Showing all jobs', 'info');
}

function updateJobCount(count) {
  const el = document.getElementById('jobCount');
  if (el) el.textContent = `${count.toLocaleString()} jobs found`;
}