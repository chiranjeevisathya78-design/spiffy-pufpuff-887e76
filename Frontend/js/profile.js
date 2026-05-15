// ============================================
// CAREERSPHERE — PROFILE JS
// ============================================

const EXPERIENCE_DATA = [
  {
    title: 'Senior Frontend Developer', company: 'Razorpay', logo: 'RZ', color: '#2CB5E8',
    duration: 'Jan 2022 – Present · 2 yrs 4 mos', location: 'Bengaluru · Hybrid',
    desc: 'Leading frontend architecture for Razorpay\'s checkout and payment dashboard products. Built reusable component libraries used by 5+ teams. Reduced page load time by 40% through performance optimization.'
  },
  {
    title: 'Full Stack Developer', company: 'Infosys', logo: 'IN', color: '#007DC6',
    duration: 'Jun 2020 – Dec 2021 · 1 yr 7 mos', location: 'Pune · On-site',
    desc: 'Developed enterprise web applications for BFSI clients using React and Node.js. Worked in an Agile team of 12, shipping features bi-weekly. Mentored 3 junior developers.'
  },
  {
    title: 'Frontend Intern', company: 'Wipro', logo: 'WI', color: '#7B2D8B',
    duration: 'Jan 2020 – May 2020 · 5 mos', location: 'Bengaluru · On-site',
    desc: 'Built UI components using React and integrated REST APIs for an internal HR management tool.'
  },
];

const SKILLS_DATA = [
  { name: 'React',       endorsements: 12, endorsed: false },
  { name: 'TypeScript',  endorsements: 9,  endorsed: false },
  { name: 'Node.js',     endorsements: 8,  endorsed: false },
  { name: 'AWS',         endorsements: 5,  endorsed: false },
  { name: 'GraphQL',     endorsements: 4,  endorsed: false },
  { name: 'Docker',      endorsements: 3,  endorsed: false },
  { name: 'PostgreSQL',  endorsements: 3,  endorsed: false },
  { name: 'Figma',       endorsements: 2,  endorsed: false },
  { name: 'Python',      endorsements: 1,  endorsed: false },
  { name: 'Git',         endorsements: 7,  endorsed: false },
];

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;
  loadUserInfo();
  renderExperience();
  renderSkills();
  initScrollReveal();
  initOpenToWork();
});

// ---- USER INFO ----
function loadUserInfo() {
  const user = getCurrentUser?.();
  if (!user) return;
  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const avatar = document.getElementById('profileAvatar');
  const name = document.getElementById('profileName');
  if (avatar) avatar.textContent = initials;
  if (name) name.textContent = user.name;
}

// ---- EXPERIENCE ----
function renderExperience() {
  const container = document.getElementById('expList');
  if (!container) return;
  container.innerHTML = EXPERIENCE_DATA.map((exp, i) => `
    <div class="exp-item">
      <div class="exp-logo" style="background:${exp.color}22;color:${exp.color};border:1px solid ${exp.color}44">${exp.logo}</div>
      <div style="flex:1">
        <p class="exp-title">${exp.title}</p>
        <p class="exp-company">${exp.company}</p>
        <p class="exp-duration">${exp.duration} · ${exp.location}</p>
        <p class="exp-desc">${exp.desc}</p>
      </div>
      <button onclick="deleteExp(${i})" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:1rem;padding:4px;transition:color 0.2s" onmouseover="this.style.color='#ef4444'" onmouseout="this.style.color='var(--text-muted)'">🗑</button>
    </div>
  `).join('');
}

function deleteExp(i) {
  if (!confirm('Remove this experience?')) return;
  EXPERIENCE_DATA.splice(i, 1);
  renderExperience();
  showToast('Removed', 'Experience entry deleted', 'info');
}

// ---- SKILLS ----
function renderSkills() {
  const grid = document.getElementById('skillsGrid');
  if (!grid) return;
  grid.innerHTML = SKILLS_DATA.map((skill, i) => `
    <div class="skill-chip" id="skill-${i}">
      <span>${skill.name}</span>
      <span class="endorsements">${skill.endorsements} ✓</span>
      <button class="endorse-btn ${skill.endorsed ? 'endorsed' : ''}" onclick="endorseSkill(${i})"
        style="${skill.endorsed ? 'background:var(--accent);color:white' : ''}">
        ${skill.endorsed ? '✓ Endorsed' : '+ Endorse'}
      </button>
    </div>
  `).join('');
}

function endorseSkill(i) {
  const skill = SKILLS_DATA[i];
  if (skill.endorsed) return;
  skill.endorsed = true;
  skill.endorsements++;
  renderSkills();
  showToast('Skill Endorsed! 🏆', `You endorsed ${skill.name}`, 'success');
}

function addSkill() {
  const input = document.getElementById('newSkillInput');
  const name = input?.value?.trim();
  if (!name) return;
  SKILLS_DATA.push({ name, endorsements: 0, endorsed: false });
  renderSkills();
  input.value = '';
  closeModal('addSkillModal');
  showToast('Skill Added!', `${name} added to your profile`, 'success');
}

// ---- PROFILE ACTIONS ----
function saveProfile() {
  closeModal('editProfileModal');
  showToast('Profile Updated!', 'Your changes have been saved', 'success');
}

function shareProfile() {
  const url = window.location.href;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url);
    showToast('Link Copied!', 'Profile URL copied to clipboard', 'success');
  } else {
    showToast('Share', 'careersphere.app/profile/johndoe', 'info');
  }
}

function downloadResume() {
  showToast('Downloading...', 'Your resume is being prepared', 'info');
  setTimeout(() => showToast('Ready!', 'Resume downloaded successfully', 'success'), 1500);
}

function changeAvatar(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const avatar = document.getElementById('profileAvatar');
    if (avatar) {
      avatar.style.backgroundImage = `url(${e.target.result})`;
      avatar.style.backgroundSize = 'cover';
      avatar.textContent = '';
    }
    showToast('Photo Updated!', 'Profile photo changed', 'success');
  };
  reader.readAsDataURL(file);
}

function changeCover(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const cover = document.querySelector('.profile-cover');
    if (cover) {
      cover.style.background = `url(${e.target.result}) center/cover no-repeat`;
      cover.style.animation = 'none';
    }
    showToast('Cover Updated!', 'Cover photo changed', 'success');
  };
  reader.readAsDataURL(file);
}

// ---- RESUME UPLOAD ----
function handleResumeDrop(e) {
  e.preventDefault();
  const drop = document.getElementById('resumeDrop');
  drop?.classList.remove('dragover');
  const file = e.dataTransfer?.files[0];
  if (file) processResumeFile(file);
}

function uploadResume(input) {
  const file = input.files[0];
  if (file) processResumeFile(file);
}

function processResumeFile(file) {
  if (file.size > 5 * 1024 * 1024) {
    showToast('File too large', 'Maximum file size is 5MB', 'error');
    return;
  }
  const drop = document.getElementById('resumeDrop');
  if (drop) {
    drop.innerHTML = `
      <p style="font-size:1.5rem;margin-bottom:8px">✅</p>
      <p style="font-weight:600;color:var(--text-primary)">${file.name}</p>
      <p style="font-size:0.75rem;color:var(--text-muted);margin-top:4px">${(file.size/1024).toFixed(0)} KB · Click to replace</p>
    `;
  }
  showToast('Resume Uploaded!', `${file.name} saved successfully`, 'success');
}

// ---- OPEN TO WORK TOGGLE ----
function initOpenToWork() {}
function toggleOpenToWork(checked) {
  const track = document.getElementById('otw-track');
  const thumb = document.getElementById('otw-thumb');
  if (track) track.style.background = checked ? 'var(--accent)' : 'var(--border)';
  if (thumb) thumb.style.left = checked ? '21px' : '3px';
  showToast(
    checked ? '🟢 Open to Work' : 'Status Hidden',
    checked ? 'Recruiters can now find you' : 'Your open to work badge is hidden',
    'info'
  );
}
