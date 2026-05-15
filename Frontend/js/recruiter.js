// ============================================
// CAREERSPHERE — RECRUITER JS
// ============================================

const JOB_POSTINGS = [
  { title: 'Senior React Developer', location: 'Remote', applicants: 38, posted: '2d ago', status: 'active' },
  { title: 'ML Engineer', location: 'Hyderabad', applicants: 27, posted: '3d ago', status: 'active' },
  { title: 'Product Manager', location: 'Bengaluru', applicants: 41, posted: '5d ago', status: 'active' },
  { title: 'DevOps Engineer', location: 'Pune', applicants: 15, posted: '1w ago', status: 'paused' },
  { title: 'UI/UX Designer', location: 'Remote', applicants: 22, posted: '2w ago', status: 'closed' },
];

const APPLICANTS = [
  { name: 'Arjun Kumar', initials: 'AK', color: '#7c3aed', role: 'React Dev', exp: '5 yrs', match: '94%', job: 'Senior React Developer' },
  { name: 'Priya Sharma', initials: 'PS', color: '#06b6d4', role: 'ML Eng', exp: '4 yrs', match: '91%', job: 'ML Engineer' },
  { name: 'Rohit Patel', initials: 'RP', color: '#10b981', role: 'PM', exp: '6 yrs', match: '88%', job: 'Product Manager' },
  { name: 'Sneha Nair', initials: 'SN', color: '#f59e0b', role: 'DevOps', exp: '3 yrs', match: '85%', job: 'DevOps Engineer' },
  { name: 'Dev Singh', initials: 'DS', color: '#ef4444', role: 'Designer', exp: '4 yrs', match: '82%', job: 'UI/UX Designer' },
];

const FUNNEL = [
  { label: 'Total Views', value: 2840, pct: 100, color: '#7c3aed' },
  { label: 'Applications', value: 143, pct: 50, color: '#06b6d4' },
  { label: 'Reviewed', value: 67, pct: 47, color: '#10b981' },
  { label: 'Shortlisted', value: 18, pct: 27, color: '#f59e0b' },
  { label: 'Interviews', value: 6, pct: 33, color: '#ef4444' },
];

document.addEventListener('DOMContentLoaded', () => {
  const user = getCurrentUser?.();
  if (!user || user.role !== 'recruiter') {
    window.location.href = 'login.html?redirect=recruiter';
    return;
  }

  loadRecruiterInfo();
  renderJobTable();
  renderApplicantTable();
  renderTopCandidates();
  renderFunnel();
  initCounters();
  initScrollReveal();
});

function loadRecruiterInfo() {
  const user = getCurrentUser?.();
  if (!user) return;
  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const nav = document.getElementById('recAvatarNav');
  const name = document.getElementById('recNameNav');
  if (nav) nav.textContent = initials;
  if (name) name.textContent = user.name.split(' ')[0];
}

function renderJobTable() {
  const tbody = document.getElementById('jobTable');
  if (!tbody) return;
  tbody.innerHTML = JOB_POSTINGS.map((job, i) => `
    <tr>
      <td style="font-weight:600">${job.title}</td>
      <td style="color:var(--text-secondary)">${job.location}</td>
      <td>
        <span style="font-weight:600">${job.applicants}</span>
        <span style="color:var(--text-muted);font-size:0.75rem"> applicants</span>
      </td>
      <td style="color:var(--text-secondary)">${job.posted}</td>
      <td><span class="status-badge ${job.status}">${job.status.charAt(0).toUpperCase() + job.status.slice(1)}</span></td>
      <td>
        <div class="table-actions">
          <button class="tbl-btn" onclick="viewApplicants('${job.title}')">View</button>
          <button class="tbl-btn" onclick="editJob(${i})">Edit</button>
          <button class="tbl-btn danger" onclick="deleteJob(${i})">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function renderApplicantTable() {
  const tbody = document.getElementById('applicantTable');
  if (!tbody) return;
  tbody.innerHTML = APPLICANTS.map((a, i) => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,${a.color},${a.color}99);display:flex;align-items:center;justify-content:center;font-size:0.72rem;font-weight:700;color:white;flex-shrink:0">${a.initials}</div>
          <div>
            <p style="font-weight:600;font-size:0.88rem">${a.name}</p>
            <p style="font-size:0.75rem;color:var(--text-secondary)">${a.role}</p>
          </div>
        </div>
      </td>
      <td style="font-size:0.82rem;color:var(--text-secondary)">${a.job}</td>
      <td style="font-size:0.82rem">${a.exp}</td>
      <td><span style="font-weight:700;color:#10b981;background:rgba(16,185,129,0.1);padding:3px 9px;border-radius:100px;font-size:0.75rem">${a.match}</span></td>
      <td>
        <div class="table-actions">
          <button class="tbl-btn" onclick="shortlist('${a.name}',${i})">⭐ Shortlist</button>
          <button class="tbl-btn" onclick="scheduleInterview('${a.name}')">📅 Interview</button>
          <button class="tbl-btn danger" onclick="rejectApplicant('${a.name}')">Reject</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function renderTopCandidates() {
  const el = document.getElementById('topCandidates');
  if (!el) return;
  el.innerHTML = APPLICANTS.slice(0, 4).map(a => `
    <div class="applicant-item">
      <div class="applicant-avatar" style="background:linear-gradient(135deg,${a.color},${a.color}99)">${a.initials}</div>
      <div>
        <p class="applicant-name">${a.name}</p>
        <p class="applicant-role">${a.role} · ${a.exp}</p>
      </div>
      <span class="applicant-match">${a.match}</span>
    </div>
  `).join('');
}

function renderFunnel() {
  const el = document.getElementById('funnelStats');
  if (!el) return;
  el.innerHTML = FUNNEL.map(f => `
    <div style="margin-bottom:14px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <span style="font-size:0.82rem;color:var(--text-secondary)">${f.label}</span>
        <span style="font-size:0.82rem;font-weight:700">${f.value.toLocaleString()}</span>
      </div>
      <div class="progress-bar" style="height:5px">
        <div style="height:100%;width:${f.pct}%;background:${f.color};border-radius:5px;transition:width 1s cubic-bezier(0.4,0,0.2,1);animation:progressFill 1.2s ease forwards;--target-width:${f.pct}%"></div>
      </div>
    </div>
  `).join('');
}

function initCounters() {
  const counters = document.querySelectorAll('.rec-stat-value[data-target]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      let current = 0;
      const step = target / 50;
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current).toLocaleString();
        if (current >= target) clearInterval(timer);
      }, 20);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

// ---- ACTIONS ----
function viewApplicants(jobTitle) {
  showToast('Viewing Applicants', `Showing candidates for: ${jobTitle}`, 'info');
}

function editJob(i) {
  const job = JOB_POSTINGS[i];
  showToast('Edit Job', `Opening editor for: ${job.title}`, 'info');
  openModal('postJobModal');
}

function deleteJob(i) {
  const job = JOB_POSTINGS[i];
  if (confirm(`Delete "${job.title}"? This cannot be undone.`)) {
    JOB_POSTINGS.splice(i, 1);
    renderJobTable();
    showToast('Deleted', 'Job posting removed', 'error');
  }
}

function shortlist(name, i) {
  const existing = JSON.parse(localStorage.getItem('cs-shortlisted') || '[]');
  if (!existing.includes(name)) {
    existing.push(name);
    localStorage.setItem('cs-shortlisted', JSON.stringify(existing));
  }
  showToast('Shortlisted ⭐', `${name} has been shortlisted`, 'success');
}

function scheduleInterview(name) {
  showToast('Interview Scheduled 📅', `Interview request sent to ${name}`, 'success');
}

function rejectApplicant(name) {
  showToast('Application Rejected', `${name} has been notified`, 'warning');
}

function submitJob(e) {
  e.preventDefault();
  closeModal('postJobModal');
  showToast('Job Posted! 🚀', 'Your job is live and visible to candidates', 'success');

  // Add to table
  const newJob = {
    title: e.target.querySelector('input').value || 'New Position',
    location: 'Bengaluru',
    applicants: 0,
    posted: 'Just now',
    status: 'active',
  };
  JOB_POSTINGS.unshift(newJob);
  renderJobTable();
}
